// app/api/auth/signup/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db, UserRecord } from '@/lib/server/db';
import { generateOtp, sendFreeEmailOtp } from '@/lib/emailOtp';
import { checkRateLimit } from '@/lib/server/auth';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(`signup_${ip}`, 10, 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many signup attempts. Please slow down.' },
        { status: 429 }
      );
    }

    const { email, name, location, phone, password, referralCode } = await request.json();

    // 1. Server-side Validations
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Full name is required (min 2 characters).' },
        { status: 400 }
      );
    }

    if (!location || typeof location !== 'string' || location.trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Location / Delivery address is required.' },
        { status: 400 }
      );
    }

    if (!phone || typeof phone !== 'string' || phone.trim().length < 8) {
      return NextResponse.json(
        { success: false, error: 'A valid phone number is required.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    // 2. Check if user already exists
    const cleanEmail = email.trim().toLowerCase();
    const existingUser = db.findUserByEmail(cleanEmail);
    if (existingUser && existingUser.emailVerified) {
      return NextResponse.json(
        { success: false, error: 'An account with this email address already exists. Please sign in.' },
        { status: 409 }
      );
    }

    // 3. Hash password with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    const userId = existingUser ? existingUser.id : `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newUser: UserRecord = {
      id: userId,
      email: cleanEmail,
      phone: phone.trim(),
      name: name.trim(),
      location: location.trim(),
      passwordHash,
      role: 'customer',
      permissions: ['place_orders', 'view_history', 'manage_addresses'],
      emailVerified: false,
      status: 'active',
      failedLoginAttempts: 0,
      lockoutUntil: null,
      loyaltyPoints: 50, // 50 Welcome bonus points
      referralCode: referralCode?.trim() || 'REF' + Math.floor(1000 + Math.random() * 9000),
      createdAt: existingUser?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.saveUser(newUser);

    // 4. Generate & Send Email OTP
    const otp = generateOtp(cleanEmail);
    const emailResult = await sendFreeEmailOtp(cleanEmail, otp);

    // 5. Log Signup in Audit Log
    db.logAuthEvent({
      userId: newUser.id,
      email: cleanEmail,
      eventType: 'SIGNUP',
      ipAddress: ip,
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: `Customer signed up from ${location}. Verification OTP dispatched.`,
    });

    return NextResponse.json({
      success: true,
      message: 'Account created! Please verify your email with the OTP code sent.',
      email: cleanEmail,
      otpPreview: emailResult.sent ? undefined : otp, // Provide preview code if local fallback
    });
  } catch (err: any) {
    console.error('[Signup API Error]:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process registration.' },
      { status: 500 }
    );
  }
}
