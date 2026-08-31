// app/api/auth/forgot-password/route.ts
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db, PasswordResetRecord } from '@/lib/server/db';
import { checkRateLimit } from '@/lib/server/auth';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!checkRateLimit(`forgot_pwd_${ip}`, 5, 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many password reset requests. Please wait a moment.' },
        { status: 429 }
      );
    }

    const { email } = await request.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = db.findUserByEmail(cleanEmail);

    // If user does not exist, return generic success message to prevent user enumeration
    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    // Generate secure 32-byte hex token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 20 * 60 * 1000; // 20 minutes expiry

    const resetRecord: PasswordResetRecord = {
      id: `reset_${Date.now()}`,
      userId: user.id,
      email: cleanEmail,
      token,
      expiresAt,
      used: false,
      createdAt: new Date().toISOString(),
    };

    db.savePasswordReset(resetRecord);

    const baseUrl = request.headers.get('origin') || 'http://localhost:3000';
    const resetLink = `${baseUrl}/auth/reset-password?token=${token}&email=${encodeURIComponent(cleanEmail)}`;

    // Send email via Brevo or SMTP
    const subject = '🔒 Password Reset Request — Actual Ice Mineral Company';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px;">
        <h2 style="color: #0A3D62; margin-top: 0;">Actual Ice Mineral Company</h2>
        <p>Hello ${user.name},</p>
        <p>You requested a password reset for your account. Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${resetLink}" style="background: #D4AF37; color: #0A3D62; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; display: inline-block;">
            Reset My Password
          </a>
        </div>
        <p style="font-size: 12px; color: #64748B;">This link expires in 20 minutes. If you did not request this, you can safely ignore this message.</p>
      </div>
    `;

    // Attempt Brevo dispatch
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (brevoApiKey) {
      try {
        await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            sender: { name: 'Actual Ice Mineral Water', email: process.env.FROM_EMAIL || 'junior0247860585@gmail.com' },
            to: [{ email: cleanEmail, name: user.name }],
            subject,
            htmlContent: html,
          }),
        });
      } catch (err) {
        console.warn('[Forgot Password] Email dispatch warning:', err);
      }
    }

    db.logAuthEvent({
      userId: user.id,
      email: cleanEmail,
      eventType: 'PASSWORD_RESET_REQUEST',
      ipAddress: ip,
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: 'Password reset link requested. Token generated.',
    });

    return NextResponse.json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.',
      resetTokenPreview: token, // Preview token for instant testing
      resetLinkPreview: resetLink,
    });
  } catch (err: any) {
    console.error('[Forgot Password Error]:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error processing request.' },
      { status: 500 }
    );
  }
}
