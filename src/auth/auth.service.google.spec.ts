jest.mock('../email/email.service', () => ({
  EmailService: class EmailService {},
}));

jest.mock('google-auth-library', () => {
  const client = {
    verifyIdToken: jest.fn(),
  };
  return {
    OAuth2Client: jest.fn().mockImplementation(() => client),
    __mockClient: client,
  };
});

import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { AuthService } from './auth.service';
import { GoogleAuthPlatform } from './auth.constants';
import { Otp } from '../models/otp.model';
import { User } from '../models/user.model';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';

type GoogleClientMock = {
  verifyIdToken: jest.Mock;
};

const googleClient = jest.requireMock<{ __mockClient: GoogleClientMock }>(
  'google-auth-library',
).__mockClient;

describe('AuthService Google sign-in', () => {
  let service: AuthService;
  const userModel = {
    findOne: jest.fn(),
    findOrCreate: jest.fn(),
  };
  const usersService = {
    getUserAuthState: jest.fn(),
  };
  const emailService = {
    sendLoginNotification: jest.fn(),
  };
  const user = {
    id: 'user-id',
    email: 'student@example.com',
    avatar: null,
    update: jest.fn(),
  };
  const configValues: Record<string, string> = {
    JWT_SECRET: 'test-jwt-secret',
    WEB_CLIENT_ID: 'web-client-id',
    ANDROID_CLIENT_ID: 'android-client-id',
    IOS_CLIENT_ID: 'ios-client-id',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    userModel.findOne.mockResolvedValue(null);
    userModel.findOrCreate.mockResolvedValue([user, true]);
    usersService.getUserAuthState.mockResolvedValue({
      id: user.id,
      email: user.email,
    });
    emailService.sendLoginNotification.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => configValues[key],
            getOrThrow: (key: string) => {
              const value = configValues[key];
              if (!value) {
                throw new Error(`Missing test configuration: ${key}`);
              }
              return value;
            },
          },
        },
        { provide: getModelToken(User), useValue: userModel },
        { provide: getModelToken(Otp), useValue: {} },
        {
          provide: JwtService,
          useValue: { sign: jest.fn().mockReturnValue('exetatest-jwt') },
        },
        { provide: EmailService, useValue: emailService },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it.each([
    [GoogleAuthPlatform.WEB, 'web-client-id'],
    [GoogleAuthPlatform.ANDROID, 'android-client-id'],
    [GoogleAuthPlatform.IOS, 'ios-client-id'],
  ] as const)(
    'verifies a %s ID token against its platform-specific audience',
    async (platform, clientId) => {
      googleClient.verifyIdToken.mockResolvedValue({
        getPayload: () => ({
          sub: 'google-subject',
          email: 'student@example.com',
          email_verified: true,
          name: 'Student Name',
          picture: 'https://cdn.example.com/avatar.png',
        }),
      });
      await expect(
        service.authenticateGoogleIdToken(
          'unlogged-google-id-token',
          platform,
          '127.0.0.1',
        ),
      ).resolves.toMatchObject({
        access_token: 'exetatest-jwt',
        user: { id: user.id, email: user.email },
      });

      expect(googleClient.verifyIdToken).toHaveBeenCalledWith({
        idToken: 'unlogged-google-id-token',
        audience: clientId,
      });
      expect(userModel.findOrCreate).toHaveBeenCalledWith({
        where: { email: 'student@example.com' },
        defaults: {
          email: 'student@example.com',
          avatar: 'https://cdn.example.com/avatar.png',
          role: 'user',
          current_streak: 0,
          longest_streak: 0,
        },
      });
    },
  );

  it('rejects invalid ID tokens without logging or creating a session', async () => {
    googleClient.verifyIdToken.mockRejectedValue(
      new Error('Invalid Google identity token'),
    );

    await expect(
      service.authenticateGoogleIdToken(
        'invalid-google-id-token',
        GoogleAuthPlatform.IOS,
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Google sign-in could not be verified.',
      },
    });
    expect(userModel.findOrCreate).not.toHaveBeenCalled();
  });
});
