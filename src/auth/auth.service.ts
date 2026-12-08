import {
  HttpException,
  HttpStatus,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { User, UserRoleEnum } from '../models/user.model';
import { Otp } from '../models/otp.model';
import { JwtPayload } from './jwt.strategy';
import { EmailService } from '../email/email.service';
import { createHmac, randomInt } from 'crypto';
import { Op, UniqueConstraintError } from 'sequelize';
import { UsersService } from '../users/users.service';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { GoogleAuthPlatform } from './auth.constants';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  private static readonly OTP_TTL_MINUTES = 10;
  private static readonly OTP_RATE_LIMIT_MAX_REQUESTS = 3;
  private static readonly OTP_RATE_LIMIT_WINDOW_MINUTES = 10;
  private static readonly INVALID_OTP_MESSAGE = 'Code OTP invalide ou expiré';
  private googleVerificationClient?: OAuth2Client;

  constructor(
    private readonly configService: ConfigService,
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(Otp)
    private otpModel: typeof Otp,
    private jwtService: JwtService,
    private emailService: EmailService,
    private usersService: UsersService,
  ) {}

  async validateUser(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email } });
  }

  async findOrCreateGoogleUser(email: string, avatar?: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const [user, created] = await this.userModel.findOrCreate({
        where: { email: normalizedEmail },
        defaults: {
          email: normalizedEmail,
          ...(avatar ? { avatar } : {}),
          role: UserRoleEnum.USER,
          current_streak: 0,
          longest_streak: 0,
        },
      });

      if (!created && avatar && user.avatar !== avatar) {
        await user.update({ avatar });
      }
      return user;
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        const concurrentUser = await this.userModel.findOne({
          where: { email: normalizedEmail },
        });
        if (concurrentUser) {
          return concurrentUser;
        }
        throw new ConflictException(
          'Google account email is already linked to another user',
        );
      }
      throw error;
    }
  }

  private getGoogleClientId(platform: GoogleAuthPlatform): string {
    const configKeyByPlatform: Record<GoogleAuthPlatform, string> = {
      [GoogleAuthPlatform.WEB]: 'WEB_CLIENT_ID',
      [GoogleAuthPlatform.ANDROID]: 'ANDROID_CLIENT_ID',
      [GoogleAuthPlatform.IOS]: 'IOS_CLIENT_ID',
    };

    return this.configService.getOrThrow<string>(configKeyByPlatform[platform]);
  }

  private getGoogleVerificationClient(): OAuth2Client {
    if (!this.googleVerificationClient) {
      this.googleVerificationClient = new OAuth2Client();
    }
    return this.googleVerificationClient;
  }

  async authenticateGoogleIdToken(
    idToken: string,
    platform: GoogleAuthPlatform,
    ipAddress: string = '0.0.0.0',
  ) {
    const audience = this.getGoogleClientId(platform);
    let payload: TokenPayload | undefined;
    try {
      const ticket = await this.getGoogleVerificationClient().verifyIdToken({
        idToken,
        audience,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException({
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Google sign-in could not be verified.',
      });
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new UnauthorizedException({
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Google sign-in could not be verified.',
      });
    }

    const user = await this.findOrCreateGoogleUser(
      payload.email,
      payload.picture,
    );
    return this.login(user, ipAddress, { notifyLoginEmail: true });
  }

  async getSessionUserState(userId: string) {
    return this.usersService.getUserAuthState(userId);
  }

  private displayNameFromEmail(email: string): string {
    return email.split('@')[0] || 'Utilisateur';
  }

  async generateJwtToken(user: User): Promise<string> {
    const payload: JwtPayload = { userId: user.id };
    return this.jwtService.sign(payload);
  }

  private getOtpPepper(): string {
    const pepper =
      this.configService.get<string>('OTP_PEPPER') ??
      this.configService.get<string>('JWT_SECRET');

    if (!pepper) {
      throw new HttpException(
        'OTP_PEPPER ou JWT_SECRET doit être configuré',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return pepper;
  }

  private hashOtp(value: string): string {
    return createHmac('sha256', this.getOtpPepper())
      .update(value, 'utf8')
      .digest('hex');
  }

  private generateOTP(): string {
    return randomInt(100000, 1000000).toString();
  }

  private isAppStoreReviewer(email: string): boolean {
    const reviewerEmail = this.configService
      .get<string>('APP_STORE_REVIEWER_EMAIL')
      ?.trim()
      .toLowerCase();

    return Boolean(reviewerEmail && email === reviewerEmail);
  }

  private isValidAppStoreReviewerOtp(otp: string): boolean {
    return (
      otp.trim() ===
      this.configService.get<string>('APP_STORE_REVIEWER_OTP')?.trim()
    );
  }

  async login(
    user: User,
    ipAddress: string = '0.0.0.0',
    options?: { notifyLoginEmail?: boolean; timezoneOffsetMinutes?: number },
  ) {
    const accessToken = await this.generateJwtToken(user);

    if (options?.notifyLoginEmail ?? true) {
      void this.emailService
        .sendLoginNotification(
          user.email,
          this.displayNameFromEmail(user.email),
          ipAddress,
          new Date(),
        )
        .catch((error: unknown) => {
          this.logger.error(
            'Échec envoi notification de connexion',
            error instanceof Error ? error.stack : String(error),
          );
        });
    }

    const userState = await this.usersService.getUserAuthState(
      user.id,
      options?.timezoneOffsetMinutes,
    );

    return {
      access_token: accessToken,
      user: userState,
    };
  }

  async sendOTP(
    email: string,
    ipAddress: string = '0.0.0.0',
  ): Promise<{ data: { expiresInSeconds: number }; message: string }> {
    if (!email || !email.trim()) {
      throw new BadRequestException("L'email est requis");
    }

    const normalizedEmail = email.trim().toLowerCase();
    const windowStart = new Date();
    windowStart.setMinutes(
      windowStart.getMinutes() - AuthService.OTP_RATE_LIMIT_WINDOW_MINUTES,
    );

    let user = await this.validateUser(normalizedEmail);

    if (!user) {
      user = await this.usersService.createUser(normalizedEmail);
    }

    // The fixed reviewer OTP is verified without sending an email or creating
    // an OTP row, so app-store reviews do not consume email quota.
    if (this.isAppStoreReviewer(normalizedEmail)) {
      return {
        data: {
          expiresInSeconds: AuthService.OTP_TTL_MINUTES * 60,
        },
        message: 'OTP envoyÃ© avec succÃ¨s',
      };
    }

    const recentOtpRequests = await this.otpModel.count({
      where: {
        user_id: user.id,
        createdAt: { [Op.gte]: windowStart },
      },
    });

    if (recentOtpRequests >= AuthService.OTP_RATE_LIMIT_MAX_REQUESTS) {
      throw new HttpException(
        'Trop de demandes OTP. Veuillez réessayer plus tard.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const now = new Date();
    await this.otpModel.update(
      { is_used: true },
      {
        where: {
          user_id: user.id,
          is_used: false,
          expires_at: { [Op.gt]: now },
        },
      },
    );

    const otp = this.generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + AuthService.OTP_TTL_MINUTES);
    const codeHash = this.hashOtp(otp);

    const otpRow = await this.otpModel.create({
      user_id: user.id,
      opt_number: codeHash,
      expires_at: otpExpiry,
      is_used: false,
    });

    try {
      await this.emailService.sendOTP(
        normalizedEmail,
        this.displayNameFromEmail(user.email),
        otp,
        ipAddress,
        new Date(),
        otpRow.id,
      );
    } catch (error) {
      await otpRow.destroy();
      this.logger.error(
        "Échec de l'envoi de l'OTP par email",
        error instanceof Error ? error.stack : String(error),
      );
      throw new HttpException(
        "Échec de l'envoi de l'OTP par email",
        HttpStatus.BAD_GATEWAY,
      );
    }

    return {
      data: {
        expiresInSeconds: AuthService.OTP_TTL_MINUTES * 60,
      },
      message: 'OTP envoyé avec succès',
    };
  }

  async verifyOTP(
    email: string,
    otp: string,
    ipAddress: string = '0.0.0.0',
    timezoneOffsetMinutes = 0,
  ) {
    const normalizedEmail = email?.trim().toLowerCase();
    const user = await this.validateUser(normalizedEmail);

    // Same response for unknown email and bad OTP (anti-enumeration)
    if (!user) {
      throw new UnauthorizedException(AuthService.INVALID_OTP_MESSAGE);
    }

    if (!otp || typeof otp !== 'string') {
      throw new UnauthorizedException(AuthService.INVALID_OTP_MESSAGE);
    }

    if (
      this.isAppStoreReviewer(normalizedEmail) &&
      this.isValidAppStoreReviewerOtp(otp)
    ) {
      return this.login(user, ipAddress, {
        notifyLoginEmail: true,
        timezoneOffsetMinutes,
      });
    }

    const now = new Date();
    const codeHash = this.hashOtp(otp.trim());
    const otpRow = await this.otpModel.findOne({
      where: {
        user_id: user.id,
        opt_number: codeHash,
        is_used: false,
        expires_at: { [Op.gt]: now },
      },
      order: [['createdAt', 'DESC']],
    });

    if (!otpRow) {
      throw new UnauthorizedException(AuthService.INVALID_OTP_MESSAGE);
    }

    await otpRow.update({ is_used: true });

    await this.otpModel.update(
      { is_used: true },
      {
        where: {
          user_id: user.id,
          is_used: false,
          id: { [Op.ne]: otpRow.id },
        },
      },
    );

    return this.login(user, ipAddress, {
      notifyLoginEmail: true,
      timezoneOffsetMinutes,
    });
  }

  async promoteToAdminByEmail(
    email: string,
    adminSecret: string,
  ): Promise<{ message: string }> {
    const configuredSecret = this.configService.get<string>('ADMIN_SECRET');

    if (!configuredSecret) {
      throw new HttpException(
        "Le secret admin n'est pas configuré. Définissez ADMIN_SECRET.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (adminSecret !== configuredSecret) {
      throw new UnauthorizedException('Secret admin invalide');
    }

    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new BadRequestException("L'email est requis");
    }

    const user = await this.validateUser(normalizedEmail);
    if (!user) {
      throw new NotFoundException('Email introuvable');
    }

    if (user.role === UserRoleEnum.ADMIN) {
      return { message: `L'utilisateur ${normalizedEmail} est déjà admin` };
    }

    await this.usersService.promoteToAdmin(user.id);

    return {
      message: `Utilisateur ${normalizedEmail} promu admin avec succès`,
    };
  }
}
