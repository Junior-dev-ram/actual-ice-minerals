// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/server/db';
import { signUserToken, checkRateLimit } from '@/lib/server/auth';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes lockout

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(`login_${ip}`, 15, 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many login attempts. Please wait a minute.' },
        { status: 429 }
      );
    }

    const { identifier, password, rememberMe } = await request.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Email/Phone and password are required.' },
        { status: 400 }
      );
    }

    // Seed admin if not yet initialized
    await db.seedAdminAccount();

    const user = db.findUserByIdentifier(identifier);

    // If user not found
    if (!user) {
      db.logAuthEvent({
        userId: null,
        email: identifier,
        eventType: 'LOGIN_FAILED',
        ipAddress: ip,
        userAgent: request.headers.get('user-agent') || 'Unknown',
        details: 'Failed login: user identifier does not exist.',
      });
      return NextResponse.json(
        { success: false, error: 'Invalid credentials. Please check your email/phone and password.' },
        { status: 401 }
      );
    }

    // Check account deactivation
    if (user.status === 'deactivated') {
      return NextResponse.json(
        { success: false, error: 'Your account has been deactivated. Please contact the administrator.' },
        { status: 403 }
      );
    }

    // Check lockout status
    const now = Date.now();
    if (user.lockoutUntil && now < user.lockoutUntil) {
      const minutesRemaining = Math.ceil((user.lockoutUntil - now) / (60 * 1000));
      return NextResponse.json(
        {
          success: false,
          error: `Account is temporarily locked due to repeated failed attempts. Please try again in ${minutesRemaining} minute(s).`,
        },
        { status: 423 }
      );
    }

    // Validate password with bcrypt
    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockoutUntil = now + LOCKOUT_DURATION_MS;
        user.status = 'locked';
        db.saveUser(user);

        db.logAuthEvent({
          userId: user.id,
          email: user.email,
          eventType: 'ACCOUNT_LOCKED',
          ipAddress: ip,
          userAgent: request.headers.get('user-agent') || 'Unknown',
          details: `Account locked for 15 minutes after ${MAX_FAILED_ATTEMPTS} failed attempts.`,
        });

        return NextResponse.json(
          {
            success: false,
            error: 'Account locked for 15 minutes due to 5 consecutive failed login attempts.',
          },
          { status: 423 }
        );
      }

      db.saveUser(user);
      db.logAuthEvent({
        userId: user.id,
        email: user.email,
        eventType: 'LOGIN_FAILED',
        ipAddress: ip,
        userAgent: request.headers.get('user-agent') || 'Unknown',
        details: `Incorrect password attempt (${user.failedLoginAttempts}/${MAX_FAILED_ATTEMPTS}).`,
      });

      return NextResponse.json(
        {
          success: false,
          error: `Invalid credentials. (${MAX_FAILED_ATTEMPTS - user.failedLoginAttempts} attempts remaining before temporary lockout).`,
        },
        { status: 401 }
      );
    }

    // Success: Reset failed attempts & lock status
    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;
    user.status = 'active';
    db.saveUser(user);

    // Sign JWT token
    const token = signUserToken(user, !!rememberMe);

    // Determine redirect target based on RBAC
    const redirectUrl = user.role === 'admin' || user.role === 'staff' ? '/admin' : '/dashboard';

    db.logAuthEvent({
      userId: user.id,
      email: user.email,
      eventType: 'LOGIN_SUCCESS',
      ipAddress: ip,
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: `Successful login as ${user.role}. Redirecting to ${redirectUrl}.`,
    });

    return NextResponse.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      redirectUrl,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        role: user.role,
        permissions: user.permissions,
        loyaltyPoints: user.loyaltyPoints,
        referralCode: user.referralCode,
      },
    });
  } catch (err: any) {
    console.error('[Login API Error]:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error during authentication.' },
      { status: 500 }
    );
  }
}
