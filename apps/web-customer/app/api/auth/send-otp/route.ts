// app/api/auth/send-otp/route.ts
import { NextResponse } from 'next/server';
import { generateOtp, sendFreeEmailOtp } from '@/lib/emailOtp';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const code = generateOtp(email);
    const { sent, message } = await sendFreeEmailOtp(email, code);

    return NextResponse.json({
      success: true,
      message,
      email,
      // Provide preview code for 100% free instant local testing
      otpPreview: code,
      isLiveSmtpSent: sent,
    });
  } catch (err: any) {
    console.error('[send-otp] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to generate email OTP.' },
      { status: 500 }
    );
  }
}
