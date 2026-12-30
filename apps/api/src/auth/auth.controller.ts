import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UnauthorizedException,
} from '@nestjs/common';

import type { Response } from 'express';

import { OAuthService } from './services/oauth.service';
import { EmailVerificationService } from './services/email-verification.service';
import { JwtAuthResponse } from './interfaces/oauth-user.interface';
import { LoginDto, RegisterDto } from './dto/local-auth.dto';
import { AuthService } from './services/auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oauthService: OAuthService,
    private readonly emailVerification: EmailVerificationService,
  ) {}

  // Helper method to keep cookie configuration DRY
  private setTokenCookie(res: Response, token: string) {
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  // --- LOCAL AUTH ROUTES ---

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<JwtAuthResponse> {
    // 1. Service handles database + verification email (no JWT issued yet)
    const result = await this.authService.register(dto);

    // 2. Only set the cookie when a token was actually issued (never for register)
    if (result.accessToken) {
      this.setTokenCookie(res, result.accessToken);
    }

    return { message: result.message ?? 'Registered successfully' };
  }

  @Post('signin')
  async signIn(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<JwtAuthResponse> {
    // 1. Service validates credentials + generates token string
    const { accessToken, role, mustChangePassword } =
      await this.authService.login(dto);

    if (!accessToken) {
      throw new UnauthorizedException('Authentication failed');
    }

    // 2. Controller handles setting the cookie
    this.setTokenCookie(res, accessToken);

    return { message: 'Signed in successfully', role, mustChangePassword };
  }

  // --- EMAIL VERIFICATION ---

  @Get('verify-email')
  async verifyEmail(
    @Query('token') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!token) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/sign-in?error=verify_failed`,
      );
    }

    const user = await this.emailVerification.consumeToken(token);

    // Issue a fresh JWT now that the email is verified.
    const accessToken = this.authService.issueAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    this.setTokenCookie(res, accessToken);

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  }

  @Post('verify-email/resend')
  async resendVerificationEmail(@Body() body: { email: string }) {
    return this.emailVerification.resend(body.email);
  }

  // --- PASSWORD RESET ---

  @Post('forgot-password')
  async forgotPassword(@Body() body: { email: string }) {
    return this.authService.forgotPassword(body.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: { token: string; password: string }) {
    return this.authService.resetPassword(body.token, body.password);
  }

  @Get('verify-reset-token')
  async verifyResetToken(@Query('token') token?: string) {
    if (!token) {
      return { valid: false, message: 'Missing reset token.' };
    }
    return this.authService.verifyResetToken(token);
  }

  // --- OAUTH ROUTES ---
  @Get(':provider')
  login(@Param('provider') provider: string, @Res() res: Response) {
    // Generate a random state string here for CSRF protection if needed
    const state = 'random-state-string';
    const url = this.oauthService.getAuthorizationUrl(provider, state);

    // Redirect the user to Google/TikTok/Discord
    res.redirect(url);
  }

  @Get(':provider/callback')
  async callback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    // authService.loginOAuthUser logic here, set the cookie on `res`,
    // and then redirect the user to your frontend dashboard without passing the token in the URL query string!
    const jwtContent = (await this.oauthService.handleCallback(
      provider,
      code,
    )) as { accessToken: string };

    //Check if it exists first
    if (!jwtContent || !jwtContent.accessToken) {
      throw new UnauthorizedException('Authentication failed');
    }

    // Setting it as a cookie during OAuth callback is much more secure than passing it via URL query params:
    this.setTokenCookie(res, jwtContent.accessToken);

    const frontendRedirectUrl = `${process.env.FRONTEND_URL}/dashboard`; // No token leak in URL query!
    res.redirect(frontendRedirectUrl);
  }
}
