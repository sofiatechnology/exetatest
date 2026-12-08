import {
  Controller,
  Get,
  HttpCode,
  Post,
  Body,
  Req,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBody,
  ApiSecurity,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { GoogleIdTokenDto } from './dto/google-id-token.dto';
import { MakeAdminDto } from './dto/make-admin.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

interface AuthenticatedRequest extends Request {
  user: { id: string; exp?: number };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Sign in with a Google ID token',
    description:
      'Verifies the ID token signature, issuer, expiration, and platform-specific audience using Google. Returns a JWT access token (same shape as OTP login). OTP is not required.',
  })
  @ApiBody({ type: GoogleIdTokenDto })
  @ApiResponse({
    status: 200,
    description: 'Google identity verified and JWT session issued',
    schema: {
      example: {
        access_token: 'eyJhbGciOiJIUzI1NiJ9...',
        user: {
          email: 'student@example.com',
          avatar: 'https://example.com/avatar.png',
          hasSelectedSections: true,
          current_streak: 0,
          longest_streak: 0,
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Google identity could not be verified',
  })
  @ApiResponse({
    status: 400,
    description: 'ID token or platform is invalid',
  })
  @ApiResponse({
    status: 500,
    description: 'Google client ID for the selected platform is not configured',
  })
  @ApiResponse({ status: 429, description: 'Too many sign-in requests' })
  googleSignIn(@Body() dto: GoogleIdTokenDto, @Req() req: Request) {
    const ipAddress = req.ip || req.socket.remoteAddress || '0.0.0.0';
    return this.authService.authenticateGoogleIdToken(
      dto.idToken,
      dto.platform,
      ipAddress,
    );
  }

  @Get('session')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Restore the current Bearer-token session' })
  @ApiSecurity({ 'JWT-auth': [] })
  @ApiResponse({
    status: 200,
    description: 'Authenticated user state and token expiry',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication required or expired',
  })
  async session(@Req() req: AuthenticatedRequest) {
    const user = await this.authService.getSessionUserState(req.user.id);
    return {
      ...user,
      ...(req.user.exp ? { exp: req.user.exp } : {}),
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log out (client-side token discard)',
    description:
      'JWT sessions are stateless on the server. Clients should discard the access token locally.',
  })
  @ApiResponse({ status: 200, description: 'Logout acknowledged' })
  logout() {
    return { success: true };
  }

  @Post('otp/send')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Envoyer un code OTP par email' })
  @ApiBody({ type: SendOtpDto })
  @ApiResponse({
    status: 200,
    description: 'OTP envoyé avec succès',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'object',
          properties: {
            expiresInSeconds: { type: 'number', example: 600 },
          },
        },
        message: { type: 'string', example: 'OTP envoyé avec succès' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Email invalide' })
  @ApiResponse({ status: 429, description: 'Trop de demandes OTP' })
  @ApiResponse({ status: 502, description: "Échec de l'envoi email" })
  async sendOTP(@Body() dto: SendOtpDto, @Req() req: Request) {
    const ipAddress = req.ip || req.socket.remoteAddress || '0.0.0.0';
    return this.authService.sendOTP(dto.email, ipAddress);
  }

  @Post('otp/verify')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Vérifier le code OTP et se connecter',
    description:
      "Le compte d'évaluation App Store configuré peut utiliser son code OTP fixe.",
  })
  @ApiHeader({
    name: 'X-Timezone-Offset-Minutes',
    required: false,
    description:
      'Décalage fuseau client en minutes (Date.getTimezoneOffset()). UTC par défaut.',
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiResponse({
    status: 200,
    description: 'OTP vérifié, retourne un JWT (30 jours)',
    schema: {
      type: 'object',
      properties: {
        access_token: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            email: { type: 'string' },
            avatar: { type: 'string', nullable: true },
            hasSelectedSections: { type: 'boolean' },
            current_streak: { type: 'number', example: 4 },
            longest_streak: { type: 'number', example: 9 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Code OTP invalide ou expiré',
  })
  @ApiResponse({
    status: 429,
    description: 'Trop de tentatives de vérification',
  })
  async verifyOTP(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    const ipAddress = req.ip || req.socket.remoteAddress || '0.0.0.0';
    return this.authService.verifyOTP(
      dto.email,
      dto.otp,
      ipAddress,
      UsersService.parseTimezoneOffsetMinutes(
        req.headers['x-timezone-offset-minutes'],
      ),
    );
  }

  @Post('make-admin')
  @ApiOperation({
    summary: 'Promouvoir un utilisateur en admin via secret serveur',
  })
  @ApiBody({ type: MakeAdminDto })
  @ApiResponse({
    status: 200,
    description: 'Utilisateur promu admin',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Utilisateur user@example.com promu admin avec succès',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Secret admin invalide' })
  @ApiResponse({ status: 404, description: 'Email introuvable' })
  @ApiResponse({ status: 500, description: 'Secret admin non configuré' })
  async makeAdmin(@Body() dto: MakeAdminDto) {
    return this.authService.promoteToAdminByEmail(dto.email, dto.adminSecret);
  }
}
