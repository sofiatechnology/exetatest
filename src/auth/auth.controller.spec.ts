jest.mock('../email/email.service', () => ({
  EmailService: class EmailService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

describe('AuthController Google sign-in', () => {
  let controller: AuthController;
  const authService = {
    authenticateGoogleIdToken: jest.fn(),
    getSessionUserState: jest.fn(),
  };
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get(AuthController);
    jest.clearAllMocks();
  });

  it('passes the supplied ID token to direct Google sign-in', async () => {
    authService.authenticateGoogleIdToken.mockResolvedValue({
      access_token: 'app-token',
      user: { id: 'user-id' },
    });
    const request = {
      ip: '127.0.0.1',
      socket: { remoteAddress: '127.0.0.1' },
    } as Request;

    await expect(
      controller.googleSignIn(
        {
          idToken: 'google-id-token',
          platform: 'ios',
        },
        request,
      ),
    ).resolves.toEqual({
      access_token: 'app-token',
      user: { id: 'user-id' },
    });
    expect(authService.authenticateGoogleIdToken).toHaveBeenCalledWith(
      'google-id-token',
      'ios',
      '127.0.0.1',
    );
  });

  it('restores session details and expiry from the authenticated request', async () => {
    authService.getSessionUserState.mockResolvedValue({
      id: 'user-id',
      email: 'student@example.com',
    });

    await expect(
      controller.session({
        user: { id: 'user-id', exp: 1_800_000_000 },
      } as Request & { user: { id: string; exp?: number } }),
    ).resolves.toEqual({
      id: 'user-id',
      email: 'student@example.com',
      exp: 1_800_000_000,
    });
  });

  it('acknowledges logout without server-side token storage', () => {
    expect(controller.logout()).toEqual({ success: true });
  });
});
