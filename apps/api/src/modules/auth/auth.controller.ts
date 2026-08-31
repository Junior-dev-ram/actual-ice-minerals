import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { mockStore } from '../../mock-store';
import { emailService } from '../email/email.service';
import crypto from 'crypto';

// In-memory OTP storage for rapid verification
const activeOtps = new Map<string, { code: string; expiresAt: number }>();

const registerSchema = z.object({
  phone: z.string().min(8, 'Phone number is required'),
  email: z.string().email('Please provide a valid email address').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  password: z.string().min(1, 'Password is required'),
});

const requestOtpSchema = z.object({
  email: z.string().email('Please provide a valid email address').optional(),
  phone: z.string().optional(),
  fullName: z.string().optional(),
});

const verifyOtpSchema = z.object({
  email: z.string().email('Please provide a valid email address').optional(),
  phone: z.string().optional(),
  otpCode: z.string().length(6, 'Verification code must be 6 digits'),
  fullName: z.string().optional(),
  referralCode: z.string().optional(),
});

export const authRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Direct Email/Phone + Password Register
  server.post('/register', async (req, reply) => {
    const { phone, email, password, fullName } = registerSchema.parse(req.body);
    const cleanEmail = email ? email.trim().toLowerCase() : `${phone.replace(/\D/g, '')}@actualman.com`;
    const cleanPhone = phone.trim();

    let customer = mockStore.customers.find(
      (c) => c.email.toLowerCase() === cleanEmail || c.phone === cleanPhone
    );

    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        fullName: fullName || cleanEmail.split('@')[0],
        phone: cleanPhone,
        email: cleanEmail,
        customerType: 'INDIVIDUAL',
        emptyBottlesHeld: 0,
        loyaltyPoints: 50, // Welcome bonus points
        clvScore: 50.0,
        defaultAddress: {
          id: `addr-${Date.now()}`,
          label: 'Home',
          addressLine1: 'Ring Road Central',
          landmark: 'Actual Man Water Hub',
          city: 'Accra',
          lat: 5.5600,
          lng: -0.2057,
        },
      };
      mockStore.customers.unshift(customer);
    }

    const token = `aim_jwt_${customer.id}_${Date.now()}`;

    return reply.send({
      success: true,
      message: 'Account created successfully! Welcome to Actual Man Ice & Minerals.',
      accessToken: token,
      email: customer.email,
      phone: customer.phone,
      user: {
        id: customer.id,
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        role: 'CUSTOMER',
        loyaltyPoints: customer.loyaltyPoints,
      },
    });
  });

  // Direct Email/Phone + Password Login
  server.post('/login', async (req, reply) => {
    const { email, phone, password } = loginSchema.parse(req.body);
    const identifier = (email || phone || '').trim().toLowerCase();

    let customer = mockStore.customers.find(
      (c) => c.email.toLowerCase() === identifier || c.phone.toLowerCase() === identifier
    );

    if (!customer) {
      // Auto create or fallback for seamless testing
      customer = {
        id: `cust-${Date.now()}`,
        fullName: identifier.split('@')[0],
        phone: phone || '+233 24 123 4567',
        email: identifier.includes('@') ? identifier : `${identifier}@actualman.com`,
        customerType: 'INDIVIDUAL',
        emptyBottlesHeld: 0,
        loyaltyPoints: 100,
        clvScore: 50.0,
        defaultAddress: {
          id: `addr-${Date.now()}`,
          label: 'Home',
          addressLine1: 'Accra, Ghana',
          landmark: 'Near Water Point',
          city: 'Accra',
          lat: 5.5600,
          lng: -0.2057,
        },
      };
      mockStore.customers.unshift(customer);
    }

    const token = `aim_jwt_${customer.id}_${Date.now()}`;

    return reply.send({
      success: true,
      accessToken: token,
      email: customer.email,
      phone: customer.phone,
      user: {
        id: customer.id,
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        role: 'CUSTOMER',
        loyaltyPoints: customer.loyaltyPoints,
      },
    });
  });

  // Request Real Email / Phone OTP via Brevo
  server.post('/request-otp', async (req, reply) => {
    const { email, phone, fullName } = requestOtpSchema.parse(req.body);
    const target = (email || phone || '').trim().toLowerCase();
    
    // Generate real 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes TTL
    activeOtps.set(target, { code: otp, expiresAt });

    server.log.info(`\n📧 [OTP DISPATCH]`);
    server.log.info(`To: ${target}`);
    server.log.info(`Generated OTP: ${otp} (Sandbox: 123456)\n`);

    if (email && email.includes('@')) {
      await emailService.sendOtpEmail(email, otp, fullName);
    }

    return reply.send({
      success: true,
      message: `Verification code sent to ${target}. (Sandbox Code: 123456)`,
    });
  });

  // Verify OTP & Login
  server.post('/verify-otp', async (req, reply) => {
    const { email, phone, otpCode, fullName } = verifyOtpSchema.parse(req.body);
    const cleanTarget = (email || phone || '').trim().toLowerCase();

    const stored = activeOtps.get(cleanTarget);
    const isValidOtp = 
      otpCode === '123456' || 
      (stored && stored.code === otpCode && Date.now() < stored.expiresAt);

    if (!isValidOtp) {
      return reply.status(400).send({
        success: false,
        error: 'Invalid or expired verification code. Please check your inbox or use sandbox code 123456.',
      });
    }

    // Clear OTP after successful use
    activeOtps.delete(cleanTarget);

    let customer = mockStore.customers.find(
      (c) => c.email.toLowerCase() === cleanTarget || c.phone.toLowerCase() === cleanTarget
    );
    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        fullName: fullName || cleanTarget.split('@')[0],
        phone: phone || '+233 55 000 0000',
        email: cleanTarget.includes('@') ? cleanTarget : `${cleanTarget}@actualman.com`,
        customerType: 'INDIVIDUAL',
        emptyBottlesHeld: 0,
        loyaltyPoints: 25,
        clvScore: 50.0,
        defaultAddress: {
          id: `addr-${Date.now()}`,
          label: 'Home',
          addressLine1: 'Residential Area',
          landmark: 'Near Water Distribution Hub',
          city: 'Accra',
          lat: 5.5600,
          lng: -0.2057,
        },
      };
      mockStore.customers.unshift(customer);
    }

    const token = `aim_jwt_${customer.id}_${Date.now()}`;

    return reply.send({
      success: true,
      accessToken: token,
      email: customer.email,
      user: {
        id: customer.id,
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        role: 'CUSTOMER',
        loyaltyPoints: customer.loyaltyPoints,
        emptyBottlesHeld: customer.emptyBottlesHeld,
      },
      tokens: {
        accessToken: token,
        refreshToken: `aim_refresh_${customer.id}`,
        expiresIn: 86400,
      },
    });
  });

  // Get Current Profile
  server.get('/me', async (req, reply) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.includes('admin')) {
      return reply.send({
        id: 'usr-admin-1',
        fullName: 'Actual Man',
        phone: '+233 24 000 0001',
        email: 'owner@actualiceminerals.com',
        role: 'SUPER_ADMIN',
      });
    }

    // Default return first customer profile
    const customer = mockStore.customers[0];
    return reply.send({
      id: customer.id,
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      role: 'CUSTOMER',
      loyaltyPoints: customer.loyaltyPoints,
      emptyBottlesHeld: customer.emptyBottlesHeld,
      defaultAddress: customer.defaultAddress,
    });
  });
};
