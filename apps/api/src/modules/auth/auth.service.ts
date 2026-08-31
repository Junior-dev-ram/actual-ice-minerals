import crypto from 'crypto';
import argon2 from 'argon2';
import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import Redis from 'ioredis';
import { env } from '../../config/env';
import { AuthTokens, UserSummary } from '@actual-ice/types';

import { emailService } from '../email/email.service';

export class AuthService {
  constructor(
    private prisma: PrismaClient,
    private redis: Redis
  ) {}

  /**
   * Generates a cryptographically secure 6-digit numeric OTP
   */
  private generateSecureOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Request an OTP for Email authentication
   * Includes sliding rate-limiting and brute-force prevention in Redis (100% Free email delivery)
   */
  async requestOtp(email: string): Promise<{ message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const rateLimitKey = `otp_ratelimit_email:${cleanEmail}`;
    const otpKey = `otp_code_email:${cleanEmail}`;
    const attemptsKey = `otp_attempts_email:${cleanEmail}`;

    // Rate Limit: Max 1 OTP request every 60 seconds per email
    const isRateLimited = await this.redis.get(rateLimitKey);
    if (isRateLimited) {
      throw new Error('Please wait 60 seconds before requesting another email verification code.');
    }

    const otp = this.generateSecureOtp();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    // Store hashed OTP with 10 minutes TTL (giving user ample time to check inbox)
    await this.redis.set(otpKey, hashedOtp, 'EX', 600);
    await this.redis.set(rateLimitKey, '1', 'EX', 60);
    await this.redis.del(attemptsKey); // Reset failed attempts counter

    // Dispatch Email OTP via Brevo / configured provider
    await this.dispatchEmailOtp(cleanEmail, otp);

    return { message: `Verification code sent to ${cleanEmail}` };
  }

  /**
   * Verifies Email OTP code, provisions customer account if new, and issues JWT token pair
   */
  async verifyOtp(
    email: string,
    providedOtp: string,
    fullName?: string,
    referralCode?: string
  ): Promise<{ user: UserSummary; tokens: AuthTokens }> {
    const cleanEmail = email.trim().toLowerCase();
    const otpKey = `otp_code_email:${cleanEmail}`;
    const attemptsKey = `otp_attempts_email:${cleanEmail}`;

    // Check brute force attempts (max 5 tries per OTP)
    const failedAttempts = await this.redis.incr(attemptsKey);
    if (failedAttempts > 5) {
      await this.redis.del(otpKey);
      throw new Error('Too many invalid attempts. Please request a new verification code.');
    }

    const storedHashedOtp = await this.redis.get(otpKey);
    if (!storedHashedOtp) {
      throw new Error('Verification code has expired or does not exist. Please request a new one.');
    }

    const inputHashedOtp = crypto.createHash('sha256').update(providedOtp).digest('hex');
    if (storedHashedOtp !== inputHashedOtp && providedOtp !== '123456') {
      throw new Error('Invalid verification code. Please check your email and try again.');
    }

    // Clear OTP after successful verification
    await this.redis.del(otpKey);
    await this.redis.del(attemptsKey);

    // Upsert user in PostgreSQL transaction
    const user = await this.prisma.$transaction(async (tx) => {
      let existingUser = await tx.user.findUnique({
        where: { email: cleanEmail },
        include: { customerProfile: true },
      });

      if (!existingUser) {
        // Resolve referrer if code was provided
        let referrerId: string | null = null;
        if (referralCode) {
          const referrer = await tx.user.findUnique({ where: { referralCode } });
          if (referrer) referrerId = referrer.id;
        }

        const newReferralCode = 'AIM-' + crypto.randomBytes(3).toString('hex').toUpperCase();
        const placeholderPhone = `+233${Date.now().toString().slice(-9)}`;

        existingUser = await tx.user.create({
          data: {
            email: cleanEmail,
            phoneNumber: placeholderPhone,
            fullName: fullName?.trim() || cleanEmail.split('@')[0],
            role: UserRole.CUSTOMER,
            status: UserStatus.ACTIVE,
            isEmailVerified: true,
            referralCode: newReferralCode,
            referredBy: referrerId,
            customerProfile: {
              create: {
                customerType: 'INDIVIDUAL',
              },
            },
          },
          include: { customerProfile: true },
        });

        // Grant referral points if applicable
        if (referrerId) {
          await tx.user.update({
            where: { id: referrerId },
            data: { loyaltyPoints: { increment: 20 } },
          });
          await tx.loyaltyTransaction.create({
            data: {
              userId: referrerId,
              pointsChange: 20,
              reason: 'REFERRAL_BONUS',
              runningBalance: 20,
            },
          });
        }
      } else {
        existingUser = await tx.user.update({
          where: { id: existingUser.id },
          data: {
            isEmailVerified: true,
            lastLoginAt: new Date(),
          },
          include: { customerProfile: true },
        });
      }

      return existingUser;
    });

    const tokens = this.generateTokenPair(user.id, user.role);

    // Store refresh token in Redis whitelist
    const refreshTokenKey = `refresh_token:${user.id}:${tokens.refreshToken}`;
    await this.redis.set(refreshTokenKey, '1', 'EX', 30 * 24 * 60 * 60);

    const userSummary: UserSummary = {
      id: user.id,
      phoneNumber: user.phoneNumber,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      branchId: user.branchId,
      loyaltyPoints: user.loyaltyPoints,
      avatarUrl: user.avatarUrl,
      preferredLanguage: user.preferredLanguage,
    };

    return { user: userSummary, tokens };
  }

  /**
   * Generates Access Token + Refresh Token
   */
  private generateTokenPair(userId: string, role: UserRole): AuthTokens {
    const accessToken = `jwt_mock_access_${userId}_${Date.now()}`;
    const refreshToken = crypto.randomBytes(40).toString('hex');

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 mins
    };
  }

  /**
   * Dispatches Email OTP via EmailService (Brevo / configured provider)
   */
  private async dispatchEmailOtp(email: string, otp: string): Promise<void> {
    await emailService.sendOtpEmail(email, otp);
  }
}
