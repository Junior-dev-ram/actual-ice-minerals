// app/api/auth/verify-email/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyStoredOtp } from '@/lib/emailOtp';
import { signUserToken } from '@/lib/server/auth';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: 'Email and verification code are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const isValid = verifyStoredOtp(cleanEmail, code);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired verification code.' },
        { status: 400 }
      );
    }

    const user = db.findUserByEmail(cleanEmail);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User record not found.' },
        { status: 404 }
      );
    }

    // Activate user
    user.emailVerified = true;
    user.status = 'active';
    db.saveUser(user);

    // Generate JWT token
    const token = signUserToken(user, true);

    // Audit log
    db.logAuthEvent({
      userId: user.id,
      email: cleanEmail,
      eventType: 'EMAIL_VERIFIED',
      ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: `User email successfully verified and activated.`,
    });

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! Welcome to Actual Ice Minerals.',
      token,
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
    console.error('[Verify Email API Error]:', err);
    return NextResponse.json(
      { success: false, error: 'Internal verification error.' },
      { status: 500 }
    );
  }
}
