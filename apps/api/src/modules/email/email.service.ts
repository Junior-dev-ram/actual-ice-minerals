import axios from 'axios';
import { env } from '../../config/env';

export interface EmailRecipient {
  email: string;
  name?: string;
}

export interface SendEmailOptions {
  to: string | EmailRecipient[];
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private static instance: EmailService;

  private constructor() {}

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Sends an email via Brevo REST API (Transactional Email)
   */
  async sendEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const recipients: EmailRecipient[] = typeof options.to === 'string'
      ? [{ email: options.to.trim().toLowerCase() }]
      : options.to;

    // Check if running in mock mode or missing API key
    if (env.EMAIL_PROVIDER === 'MOCK' || (!env.BREVO_API_KEY && env.EMAIL_PROVIDER === 'BREVO')) {
      console.log('\n==================================================');
      console.log('📧 [MOCK EMAIL DISPATCH]');
      console.log(`To: ${recipients.map((r) => r.email).join(', ')}`);
      console.log(`Subject: ${options.subject}`);
      console.log('==================================================\n');
      return { success: true, messageId: `mock_${Date.now()}` };
    }

    if (env.EMAIL_PROVIDER === 'BREVO' && env.BREVO_API_KEY) {
      try {
        const payload = {
          sender: {
            name: env.FROM_NAME,
            email: env.FROM_EMAIL_ADDRESS,
          },
          to: recipients.map((r) => ({
            email: r.email,
            name: r.name || r.email.split('@')[0],
          })),
          subject: options.subject,
          htmlContent: options.html,
          textContent: options.text,
        };

        const response = await axios.post(
          'https://api.brevo.com/v3/smtp/email',
          payload,
          {
            headers: {
              'api-key': env.BREVO_API_KEY,
              'content-type': 'application/json',
              'accept': 'application/json',
            },
            timeout: 10000,
          }
        );

        console.log(`✅ [BREVO EMAIL SENT] Message ID: ${response.data?.messageId || 'Success'} to ${recipients[0].email}`);
        return { success: true, messageId: response.data?.messageId };
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || err.message || 'Failed to send email via Brevo';
        console.error(`❌ [BREVO EMAIL ERROR] Failed to send email to ${recipients[0]?.email}:`, errorMsg);
        return { success: false, error: errorMsg };
      }
    }

    return { success: false, error: `Unsupported email provider: ${env.EMAIL_PROVIDER}` };
  }

  /**
   * Dispatches branded 6-Digit OTP Verification Email
   */
  async sendOtpEmail(email: string, otp: string, recipientName?: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const subject = `Your Verification Code: ${otp} - Actual Ice Mineral Water`;
    const nameDisplay = recipientName ? `Hello ${recipientName},` : 'Hello,';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0f172a; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" max-width="540" cellspacing="0" cellpadding="0" border="0" style="max-width: 540px; background-color: #1e293b; border-radius: 16px; border: 1px solid #334155; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); padding: 32px 24px; text-align: center;">
              <div style="font-size: 36px; line-height: 1; margin-bottom: 8px;">💧</div>
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Actual Ice Mineral Water</h1>
              <p style="margin: 6px 0 0 0; color: #e0f2fe; font-size: 13px; font-weight: 500;">Pure, Natural Hydration • Takoradi, Ghana</p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 28px;">
              <p style="margin: 0 0 16px 0; color: #f8fafc; font-size: 16px; font-weight: 600;">
                ${nameDisplay}
              </p>
              <p style="margin: 0 0 24px 0; color: #94a3b8; font-size: 14px; line-height: 1.6;">
                Use the one-time verification code below to securely log into your Actual Ice Minerals account:
              </p>

              <!-- OTP Code Display Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0f172a; border-radius: 12px; border: 1px dashed #0284c7; margin-bottom: 24px;">
                <tr>
                  <td align="center" style="padding: 24px 16px;">
                    <div style="font-size: 38px; font-weight: 800; color: #38bdf8; letter-spacing: 8px; font-family: 'Courier New', Courier, monospace;">
                      ${otp}
                    </div>
                    <div style="color: #64748b; font-size: 12px; margin-top: 8px; font-weight: 500;">
                      Expires in 10 minutes • Single use only
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 16px 0; color: #64748b; font-size: 13px; line-height: 1.5;">
                If you did not request this verification code, please disregard this email or contact support if you have security concerns.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #0f172a; padding: 20px 24px; border-top: 1px solid #1e293b; text-align: center;">
              <p style="margin: 0 0 4px 0; color: #64748b; font-size: 11px; font-weight: 500;">
                Actual Ice Mineral Company • Kwesimintsim Highway, Opp. Risen Christ Church, Takoradi
              </p>
              <p style="margin: 0; color: #475569; font-size: 10px;">
                © ${new Date().getFullYear()} Actual Ice Mineral Water. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    return this.sendEmail({
      to: email,
      subject,
      html,
      text: `Your Actual Ice Minerals Verification Code is: ${otp}. It will expire in 10 minutes.`,
    });
  }
}

export const emailService = EmailService.getInstance();
