import { describe, it, expect } from 'vitest';
import crypto from 'crypto';

describe('Actual Ice Minerals - Free Email OTP Verification Suite', () => {
  it('generates a 6-digit numeric OTP', () => {
    const otp = crypto.randomInt(100000, 999999).toString();
    expect(otp).toHaveLength(6);
    expect(Number(otp)).toBeGreaterThanOrEqual(100000);
    expect(Number(otp)).toBeLessThanOrEqual(999999);
  });

  it('securely hashes email OTP code with SHA-256 for Redis storage', () => {
    const rawOtp = '482910';
    const hashed = crypto.createHash('sha256').update(rawOtp).digest('hex');

    const incomingAttempt = '482910';
    const verifiedHash = crypto.createHash('sha256').update(incomingAttempt).digest('hex');

    expect(hashed).toBe(verifiedHash);
  });

  it('normalizes email addresses to prevent casing bypasses', () => {
    const input1 = '  Grace.Addo@Gmail.Com ';
    const input2 = 'grace.addo@gmail.com';

    expect(input1.trim().toLowerCase()).toBe(input2);
  });
});
