// src/lib/server/auth.ts
import jwt from 'jsonwebtoken';
import { UserRecord, UserRole } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'actual_ice_mineral_secret_jwt_key_kwesimintsim_2026';

export type JwtPayload = {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: string[];
  rememberMe?: boolean;
  iat?: number;
  exp?: number;
};

export function signUserToken(user: UserRecord, rememberMe = false): string {
  const expiresIn = rememberMe ? '30d' : '24h';
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: user.permissions,
    rememberMe,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyUserToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (err) {
    return null;
  }
}

// In-memory request rate limiter (IP -> timestamps array)
const rateLimitMap = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 10, windowMs = 60 * 1000): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(key) || [];
  const validTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= maxRequests) {
    rateLimitMap.set(key, validTimestamps);
    return false; // Rate limit exceeded
  }

  validTimestamps.push(now);
  rateLimitMap.set(key, validTimestamps);
  return true; // Allowed
}
