// app/api/auth/verify-otp/route.ts
import { NextResponse } from 'next/server';
import { verifyStoredOtp } from '@/lib/emailOtp';

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: 'Email and verification code are required.' },
        { status: 400 }
      );
    }

    const isValid = verifyStoredOtp(email, code);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired verification code.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Email address verified successfully!',
    });
  } catch (err: any) {
    console.error('[verify-otp] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal verification error.' },
      { status: 500 }
    );
  }
}
