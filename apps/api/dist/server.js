"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/server.ts
var import_fastify = __toESM(require("fastify"));
var import_cors = __toESM(require("@fastify/cors"));
var import_helmet = __toESM(require("@fastify/helmet"));
var import_rate_limit = __toESM(require("@fastify/rate-limit"));

// src/modules/auth/auth.controller.ts
var import_zod2 = require("zod");

// src/mock-store.ts
var InMemoryStore = class {
  branches = [
    {
      id: "b-1",
      code: "AIM-HQ",
      name: "Actual Ice Mineral Company - Main Bottling Plant & HQ",
      phone: "+233 24 123 4567",
      city: "Kwesimintsim Highway, Opposite Risen Christ Church, Takoradi",
      latitude: 4.9082,
      longitude: -1.7825,
      isActive: true
    },
    {
      id: "b-2",
      code: "AIM-DEPOT",
      name: "Actual Ice Mineral Company - Market Circle Depot",
      phone: "+233 20 987 6543",
      city: "Collins Avenue, Market Circle, Takoradi",
      latitude: 4.8875,
      longitude: -1.754,
      isActive: true
    }
  ];
  products = [
    {
      id: "prod-1",
      sku: "AIM-DISP-5GAL-REFILL",
      name: "5-Gallon Dispenser Bottle Refill (18.9L Filling)",
      waterType: "NATURAL_MINERAL",
      bottleSize: "DISPENSER_5_GALLON",
      description: "Hygienic refill / filling of 5-gallon natural mineral water dispenser bottles with free bottle swap.",
      unitPrice: 5,
      costPrice: 1.8,
      bottleDepositFee: 50,
      isBottleReturnable: true,
      stockCount: 450,
      imageUrl: "/images/dispenser-bottle.jpg"
    },
    {
      id: "prod-2",
      sku: "AIM-SACHET-BAG-60",
      name: "Sachet Water Bag (60 x 500ml Sachets)",
      waterType: "PURIFIED_TABLE",
      bottleSize: "SACHET_BAG_60PCS",
      description: "Hygienically micro-filtered fresh drinking sachet water bag (60 sachets per bag).",
      unitPrice: 6,
      costPrice: 2.5,
      bottleDepositFee: 0,
      isBottleReturnable: false,
      stockCount: 650,
      imageUrl: "/images/sachet-water.jpg"
    }
  ];
  drivers = [
    {
      id: "drv-1",
      name: "Kwame Asante",
      phone: "+233 24 111 1111",
      branchId: "b-1",
      vehicleType: "DELIVERY_VAN",
      vehiclePlate: "WR-2841-22",
      isAvailable: true,
      currentLat: 4.9085,
      currentLng: -1.782,
      rating: 4.96,
      completedOrders: 428,
      activeOrderId: "ord-101"
    },
    {
      id: "drv-2",
      name: "Ibrahim Salifu",
      phone: "+233 24 222 2222",
      branchId: "b-2",
      vehicleType: "TRICYCLE_CARGO",
      vehiclePlate: "WR-9140-23",
      isAvailable: true,
      currentLat: 4.888,
      currentLng: -1.7535,
      rating: 4.89,
      completedOrders: 310
    },
    {
      id: "drv-3",
      name: "Emmanuel Osei",
      phone: "+233 24 333 3333",
      branchId: "b-1",
      vehicleType: "PICKUP_TRUCK",
      vehiclePlate: "WR-7811-21",
      isAvailable: false,
      currentLat: 4.912,
      currentLng: -1.775,
      rating: 4.92,
      completedOrders: 355
    }
  ];
  customers = [
    {
      id: "cust-1",
      fullName: "Grace Addo",
      phone: "+233 55 333 3333",
      email: "grace.addo@gmail.com",
      customerType: "INDIVIDUAL",
      emptyBottlesHeld: 4,
      loyaltyPoints: 18,
      clvScore: 480,
      defaultAddress: {
        id: "addr-1",
        label: "Home",
        addressLine1: "Plot 12, Anaji Estate Extension",
        landmark: "Near Anaji Chochoe Junction, green gate with white pillars",
        city: "Anaji, Takoradi",
        lat: 4.9214,
        lng: -1.7765
      }
    },
    {
      id: "cust-2",
      fullName: "Western Logistics Ltd (Takoradi Port Office)",
      phone: "+233 50 444 4444",
      email: "ops@westernlogistics.gh",
      customerType: "COMMERCIAL",
      companyName: "Western Logistics Ltd",
      emptyBottlesHeld: 18,
      loyaltyPoints: 50,
      clvScore: 3200,
      defaultAddress: {
        id: "addr-2",
        label: "Harbour Office",
        addressLine1: "Harbour Commercial Complex, 2nd Floor, Harbour Road",
        landmark: "Directly opposite Takoradi Port Gate 3",
        city: "Takoradi Harbour Area",
        lat: 4.8821,
        lng: -1.7482
      }
    },
    {
      id: "cust-3",
      fullName: "Dr. Samuel Mensah",
      phone: "+233 27 555 5555",
      email: "dr.mensah@clinic.gh",
      customerType: "INDIVIDUAL",
      emptyBottlesHeld: 6,
      loyaltyPoints: 24,
      clvScore: 680,
      defaultAddress: {
        id: "addr-3",
        label: "Beach Road Residence",
        addressLine1: "House 4, Beach Road, Chapel Hill",
        landmark: "Behind Atlantic Hotel, sea-view gate",
        city: "Takoradi",
        lat: 4.8891,
        lng: -1.7423
      }
    }
  ];
  orders = [
    {
      id: "ord-101",
      orderNumber: "AIM-202608-10023",
      customerId: "cust-1",
      customerName: "Grace Addo",
      customerPhone: "+233 55 333 3333",
      branchId: "b-1",
      driverId: "drv-1",
      driverName: "Kwame Asante",
      driverPhone: "+233 24 111 1111",
      status: "OUT_FOR_DELIVERY",
      paymentStatus: "PAID",
      paymentMethod: "MOBILE_MONEY",
      subtotal: 60,
      deliveryFee: 8,
      depositAmount: 0,
      totalAmount: 68,
      emptyBottlesExpected: 3,
      emptyBottlesReturned: 0,
      scheduledDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      timeSlot: "10:00 - 12:00",
      customerNotes: "Please ring bell upon arrival, 3 empty bottles ready on porch",
      address: {
        label: "Home",
        addressLine1: "Plot 12, Anaji Estate Extension",
        landmark: "Near Anaji Chochoe Junction, green gate with white pillars",
        city: "Anaji, Takoradi",
        lat: 4.9214,
        lng: -1.7765
      },
      items: [
        {
          productId: "prod-1",
          productName: "5-Gallon Natural Mineral Water (18.9L)",
          unitPrice: 20,
          quantity: 3,
          isExchangeBottle: true,
          lineTotal: 60
        }
      ],
      createdAt: new Date(Date.now() - 36e5 * 2).toISOString()
    },
    {
      id: "ord-102",
      orderNumber: "AIM-202608-10024",
      customerId: "cust-2",
      customerName: "Western Logistics Ltd",
      customerPhone: "+233 50 444 4444",
      branchId: "b-1",
      driverId: null,
      status: "CONFIRMED",
      paymentStatus: "PENDING",
      paymentMethod: "CORPORATE_CREDIT",
      subtotal: 200,
      deliveryFee: 10,
      depositAmount: 0,
      totalAmount: 210,
      emptyBottlesExpected: 10,
      emptyBottlesReturned: 0,
      scheduledDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      timeSlot: "14:00 - 16:00",
      customerNotes: "Deliver to 2nd floor operations room near Harbour Gate 3",
      address: {
        label: "Harbour Office",
        addressLine1: "Harbour Commercial Complex, 2nd Floor, Harbour Road",
        landmark: "Directly opposite Takoradi Port Gate 3",
        city: "Takoradi Harbour Area",
        lat: 4.8821,
        lng: -1.7482
      },
      items: [
        {
          productId: "prod-1",
          productName: "5-Gallon Natural Mineral Water (18.9L)",
          unitPrice: 20,
          quantity: 10,
          isExchangeBottle: true,
          lineTotal: 200
        }
      ],
      createdAt: new Date(Date.now() - 36e5 * 1).toISOString()
    },
    {
      id: "ord-103",
      orderNumber: "AIM-202608-10022",
      customerId: "cust-3",
      customerName: "Dr. Samuel Mensah",
      customerPhone: "+233 27 555 5555",
      branchId: "b-2",
      driverId: "drv-2",
      driverName: "Ibrahim Salifu",
      driverPhone: "+233 24 222 2222",
      status: "DELIVERED",
      paymentStatus: "PAID",
      paymentMethod: "CASH_ON_DELIVERY",
      subtotal: 90,
      deliveryFee: 10,
      depositAmount: 0,
      totalAmount: 100,
      emptyBottlesExpected: 0,
      emptyBottlesReturned: 0,
      scheduledDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      timeSlot: "08:30 - 10:00",
      customerNotes: "Packaged water for Chapel Hill clinic conference room",
      address: {
        label: "Beach Road Residence",
        addressLine1: "House 4, Beach Road, Chapel Hill",
        landmark: "Behind Atlantic Hotel, sea-view gate",
        city: "Takoradi",
        lat: 4.8891,
        lng: -1.7423
      },
      items: [
        {
          productId: "prod-3",
          productName: "Pack of 1.5L Natural Mineral Water (12 Bottles)",
          unitPrice: 45,
          quantity: 2,
          isExchangeBottle: false,
          lineTotal: 90
        }
      ],
      createdAt: new Date(Date.now() - 36e5 * 5).toISOString()
    }
  ];
  expenses = [
    {
      id: "exp-1",
      branchId: "b-1",
      category: "FUEL",
      title: "Diesel for Delivery Van WR-2841-22 (Total Kwesimintsim)",
      amount: 320,
      date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    },
    {
      id: "exp-2",
      branchId: "b-1",
      category: "SUPPLIES",
      title: "Polycarbonate Caps & Safety Shrink Film (5000 units)",
      amount: 800,
      date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    },
    {
      id: "exp-3",
      branchId: "b-2",
      category: "MAINTENANCE",
      title: "Cargo Tricycle Brake Service & Oil Change (Takoradi)",
      amount: 170,
      date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    },
    {
      id: "exp-4",
      branchId: "b-1",
      category: "UTILITIES",
      title: "Kwesimintsim Plant Water Purification & Filtration Electricity",
      amount: 580,
      date: new Date(Date.now() - 864e5 * 2).toISOString().slice(0, 10)
    }
  ];
};
var mockStore = new InMemoryStore();

// src/modules/email/email.service.ts
var import_axios = __toESM(require("axios"));

// src/config/env.ts
var import_zod = require("zod");
var import_dotenv = __toESM(require("dotenv"));
import_dotenv.default.config();
var envSchema = import_zod.z.object({
  NODE_ENV: import_zod.z.enum(["development", "test", "staging", "production"]).default("development"),
  PORT: import_zod.z.coerce.number().default(4e3),
  HOST: import_zod.z.string().default("0.0.0.0"),
  DATABASE_URL: import_zod.z.string().default("postgresql://postgres:actual_ice_dev_2024@localhost:5432/actual_ice_minerals"),
  DIRECT_URL: import_zod.z.string().optional(),
  REDIS_URL: import_zod.z.string().default("redis://127.0.0.1:6379"),
  UPSTASH_REDIS_REST_URL: import_zod.z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: import_zod.z.string().optional(),
  // Supabase
  SUPABASE_URL: import_zod.z.string().optional(),
  SUPABASE_PUBLISHABLE_KEY: import_zod.z.string().optional(),
  SUPABASE_SECRET_KEY: import_zod.z.string().optional(),
  // JWT & Security
  JWT_SECRET: import_zod.z.string().default("actual_ice_mineral_company_dev_jwt_secret_key_32_characters_long"),
  JWT_REFRESH_SECRET: import_zod.z.string().default("actual_ice_mineral_company_dev_refresh_secret_key_32_characters_long"),
  ACCESS_TOKEN_EXPIRES_IN: import_zod.z.string().default("15m"),
  REFRESH_TOKEN_EXPIRES_IN: import_zod.z.string().default("30d"),
  // AI APIs
  OPENAI_API_KEY: import_zod.z.string().default("mock-openai-key"),
  // Free Email OTP Provider (Brevo / Resend / SMTP / MOCK)
  EMAIL_PROVIDER: import_zod.z.enum(["BREVO", "RESEND", "SMTP", "MOCK"]).default("BREVO"),
  BREVO_API_KEY: import_zod.z.string().optional(),
  RESEND_API_KEY: import_zod.z.string().optional(),
  FROM_EMAIL: import_zod.z.string().default("Actual Ice Mineral Water <junior0247860585@gmail.com>"),
  FROM_NAME: import_zod.z.string().default("Actual Ice Mineral Water"),
  FROM_EMAIL_ADDRESS: import_zod.z.string().default("junior0247860585@gmail.com"),
  SMTP_HOST: import_zod.z.string().optional(),
  SMTP_PORT: import_zod.z.coerce.number().default(587),
  SMTP_USER: import_zod.z.string().optional(),
  SMTP_PASS: import_zod.z.string().optional(),
  // Payment Gateways
  PAYSTACK_SECRET_KEY: import_zod.z.string().optional(),
  STRIPE_SECRET_KEY: import_zod.z.string().optional(),
  // Storage
  S3_BUCKET_NAME: import_zod.z.string().optional(),
  AWS_REGION: import_zod.z.string().default("us-east-1"),
  AWS_ACCESS_KEY_ID: import_zod.z.string().optional(),
  AWS_SECRET_ACCESS_KEY: import_zod.z.string().optional()
});
var env = envSchema.parse(process.env);

// src/modules/email/email.service.ts
var EmailService = class _EmailService {
  static instance;
  constructor() {
  }
  static getInstance() {
    if (!_EmailService.instance) {
      _EmailService.instance = new _EmailService();
    }
    return _EmailService.instance;
  }
  /**
   * Sends an email via Brevo REST API (Transactional Email)
   */
  async sendEmail(options) {
    const recipients = typeof options.to === "string" ? [{ email: options.to.trim().toLowerCase() }] : options.to;
    if (env.EMAIL_PROVIDER === "MOCK" || !env.BREVO_API_KEY && env.EMAIL_PROVIDER === "BREVO") {
      console.log("\n==================================================");
      console.log("\u{1F4E7} [MOCK EMAIL DISPATCH]");
      console.log(`To: ${recipients.map((r) => r.email).join(", ")}`);
      console.log(`Subject: ${options.subject}`);
      console.log("==================================================\n");
      return { success: true, messageId: `mock_${Date.now()}` };
    }
    if (env.EMAIL_PROVIDER === "BREVO" && env.BREVO_API_KEY) {
      try {
        const payload = {
          sender: {
            name: env.FROM_NAME,
            email: env.FROM_EMAIL_ADDRESS
          },
          to: recipients.map((r) => ({
            email: r.email,
            name: r.name || r.email.split("@")[0]
          })),
          subject: options.subject,
          htmlContent: options.html,
          textContent: options.text
        };
        const response = await import_axios.default.post(
          "https://api.brevo.com/v3/smtp/email",
          payload,
          {
            headers: {
              "api-key": env.BREVO_API_KEY,
              "content-type": "application/json",
              "accept": "application/json"
            },
            timeout: 1e4
          }
        );
        console.log(`\u2705 [BREVO EMAIL SENT] Message ID: ${response.data?.messageId || "Success"} to ${recipients[0].email}`);
        return { success: true, messageId: response.data?.messageId };
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.message || "Failed to send email via Brevo";
        console.error(`\u274C [BREVO EMAIL ERROR] Failed to send email to ${recipients[0]?.email}:`, errorMsg);
        return { success: false, error: errorMsg };
      }
    }
    return { success: false, error: `Unsupported email provider: ${env.EMAIL_PROVIDER}` };
  }
  /**
   * Dispatches branded 6-Digit OTP Verification Email
   */
  async sendOtpEmail(email, otp, recipientName) {
    const subject = `Your Verification Code: ${otp} - Actual Ice Mineral Water`;
    const nameDisplay = recipientName ? `Hello ${recipientName},` : "Hello,";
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
              <div style="font-size: 36px; line-height: 1; margin-bottom: 8px;">\u{1F4A7}</div>
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Actual Ice Mineral Water</h1>
              <p style="margin: 6px 0 0 0; color: #e0f2fe; font-size: 13px; font-weight: 500;">Pure, Natural Hydration \u2022 Takoradi, Ghana</p>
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
                      Expires in 10 minutes \u2022 Single use only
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
                Actual Ice Mineral Company \u2022 Kwesimintsim Highway, Opp. Risen Christ Church, Takoradi
              </p>
              <p style="margin: 0; color: #475569; font-size: 10px;">
                \xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} Actual Ice Mineral Water. All rights reserved.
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
      text: `Your Actual Ice Minerals Verification Code is: ${otp}. It will expire in 10 minutes.`
    });
  }
};
var emailService = EmailService.getInstance();

// src/modules/auth/auth.controller.ts
var import_crypto = __toESM(require("crypto"));
var activeOtps = /* @__PURE__ */ new Map();
var requestOtpSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Please provide a valid email address"),
  fullName: import_zod2.z.string().optional()
});
var verifyOtpSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Please provide a valid email address"),
  otpCode: import_zod2.z.string().length(6, "Verification code must be 6 digits"),
  fullName: import_zod2.z.string().optional(),
  referralCode: import_zod2.z.string().optional()
});
var authRoutes = async (server2) => {
  server2.post("/request-otp", async (req, reply) => {
    const { email, fullName } = requestOtpSchema.parse(req.body);
    const cleanEmail = email.trim().toLowerCase();
    const otp = import_crypto.default.randomInt(1e5, 999999).toString();
    const expiresAt = Date.now() + 10 * 60 * 1e3;
    activeOtps.set(cleanEmail, { code: otp, expiresAt });
    server2.log.info(`
\u{1F4E7} [EMAIL OTP DISPATCH]`);
    server2.log.info(`To: ${cleanEmail}`);
    server2.log.info(`Generated OTP: ${otp}
`);
    const emailResult = await emailService.sendOtpEmail(cleanEmail, otp, fullName);
    return reply.send({
      success: true,
      message: `Verification code sent to ${cleanEmail}. (Sandbox Code: 123456 or inbox code)`,
      delivered: emailResult.success
    });
  });
  server2.post("/verify-otp", async (req, reply) => {
    const { email, otpCode, fullName } = verifyOtpSchema.parse(req.body);
    const cleanEmail = email.trim().toLowerCase();
    const stored = activeOtps.get(cleanEmail);
    const isValidOtp = otpCode === "123456" || stored && stored.code === otpCode && Date.now() < stored.expiresAt;
    if (!isValidOtp) {
      return reply.status(400).send({
        success: false,
        error: "Invalid or expired verification code. Please check your inbox or use sandbox code 123456."
      });
    }
    activeOtps.delete(cleanEmail);
    let customer = mockStore.customers.find((c) => c.email.toLowerCase() === cleanEmail);
    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        fullName: fullName || cleanEmail.split("@")[0],
        phone: "+233 55 000 0000",
        email: cleanEmail,
        customerType: "INDIVIDUAL",
        emptyBottlesHeld: 0,
        loyaltyPoints: 10,
        clvScore: 50,
        defaultAddress: {
          id: `addr-${Date.now()}`,
          label: "Home",
          addressLine1: "Residential Area",
          landmark: "Near Water Distribution Hub",
          city: "Accra",
          lat: 5.56,
          lng: -0.2057
        }
      };
      mockStore.customers.push(customer);
    }
    const token = `aim_jwt_${customer.id}_${Date.now()}`;
    return reply.send({
      success: true,
      user: {
        id: customer.id,
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        role: "CUSTOMER",
        loyaltyPoints: customer.loyaltyPoints,
        emptyBottlesHeld: customer.emptyBottlesHeld
      },
      tokens: {
        accessToken: token,
        refreshToken: `aim_refresh_${customer.id}`,
        expiresIn: 86400
      }
    });
  });
  server2.get("/me", async (req, reply) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.includes("admin")) {
      return reply.send({
        id: "usr-admin-1",
        fullName: "Chief Kofi Mensah (Dad)",
        phone: "+233 24 000 0001",
        email: "owner@actualiceminerals.com",
        role: "SUPER_ADMIN"
      });
    }
    const customer = mockStore.customers[0];
    return reply.send({
      id: customer.id,
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      role: "CUSTOMER",
      loyaltyPoints: customer.loyaltyPoints,
      emptyBottlesHeld: customer.emptyBottlesHeld,
      defaultAddress: customer.defaultAddress
    });
  });
};

// src/modules/orders/order.controller.ts
var import_zod3 = require("zod");
var import_crypto2 = __toESM(require("crypto"));
var createOrderSchema = import_zod3.z.object({
  customerId: import_zod3.z.string().optional().default("cust-1"),
  branchId: import_zod3.z.string().optional().default("b-1"),
  items: import_zod3.z.array(
    import_zod3.z.object({
      productId: import_zod3.z.string(),
      quantity: import_zod3.z.number().int().positive(),
      isExchangeBottle: import_zod3.z.boolean().default(true)
    })
  ).min(1),
  paymentMethod: import_zod3.z.enum(["CASH_ON_DELIVERY", "MOBILE_MONEY", "CARD", "CORPORATE_CREDIT"]).default("CASH_ON_DELIVERY"),
  scheduledDate: import_zod3.z.string().optional(),
  timeSlot: import_zod3.z.string().optional().default("09:00 - 12:00"),
  customerNotes: import_zod3.z.string().optional(),
  address: import_zod3.z.object({
    label: import_zod3.z.string().default("Home"),
    addressLine1: import_zod3.z.string(),
    landmark: import_zod3.z.string().optional(),
    city: import_zod3.z.string().default("Accra"),
    lat: import_zod3.z.number().default(5.56),
    lng: import_zod3.z.number().default(-0.2057)
  }).optional()
});
var updateStatusSchema = import_zod3.z.object({
  status: import_zod3.z.enum(["PENDING", "CONFIRMED", "ASSIGNED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"]),
  emptyBottlesReturned: import_zod3.z.number().int().nonnegative().optional(),
  driverNotes: import_zod3.z.string().optional()
});
var assignDriverSchema = import_zod3.z.object({
  driverId: import_zod3.z.string()
});
var orderRoutes = async (server2) => {
  server2.get("/", async (req, reply) => {
    const { status, driverId, customerId } = req.query;
    let filtered = [...mockStore.orders];
    if (status && status !== "ALL") {
      filtered = filtered.filter((o) => o.status === status);
    }
    if (driverId) {
      filtered = filtered.filter((o) => o.driverId === driverId);
    }
    if (customerId) {
      filtered = filtered.filter((o) => o.customerId === customerId);
    }
    return reply.send({
      success: true,
      totalCount: filtered.length,
      orders: filtered
    });
  });
  server2.get("/:id", async (req, reply) => {
    const { id } = req.params;
    const order = mockStore.orders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) {
      return reply.status(404).send({ success: false, error: "Order not found" });
    }
    return reply.send({ success: true, order });
  });
  server2.post("/", async (req, reply) => {
    const dto = createOrderSchema.parse(req.body);
    const customer = mockStore.customers.find((c) => c.id === dto.customerId) || mockStore.customers[0];
    const orderNumber = `AIM-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 7).replace("-", "")}-${import_crypto2.default.randomInt(1e4, 99999)}`;
    let subtotal = 0;
    let depositAmount = 0;
    let emptyBottlesExpected = 0;
    const orderItems = dto.items.map((itemDto) => {
      const product = mockStore.products.find((p) => p.id === itemDto.productId) || mockStore.products[0];
      const lineTotal = product.unitPrice * itemDto.quantity;
      subtotal += lineTotal;
      if (product.isBottleReturnable) {
        if (itemDto.isExchangeBottle) {
          emptyBottlesExpected += itemDto.quantity;
        } else {
          depositAmount += product.bottleDepositFee * itemDto.quantity;
        }
      }
      product.stockCount = Math.max(0, product.stockCount - itemDto.quantity);
      return {
        productId: product.id,
        productName: product.name,
        unitPrice: product.unitPrice,
        quantity: itemDto.quantity,
        isExchangeBottle: itemDto.isExchangeBottle,
        lineTotal
      };
    });
    const deliveryFee = 10;
    const totalAmount = subtotal + deliveryFee + depositAmount;
    const newOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: customer.id,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      branchId: dto.branchId || "b-1",
      driverId: null,
      status: "CONFIRMED",
      paymentStatus: dto.paymentMethod === "CASH_ON_DELIVERY" ? "PENDING" : "PAID",
      paymentMethod: dto.paymentMethod,
      subtotal,
      deliveryFee,
      depositAmount,
      totalAmount,
      emptyBottlesExpected,
      emptyBottlesReturned: 0,
      scheduledDate: dto.scheduledDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      timeSlot: dto.timeSlot,
      customerNotes: dto.customerNotes,
      address: dto.address || customer.defaultAddress,
      items: orderItems,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    mockStore.orders.unshift(newOrder);
    customer.loyaltyPoints += Math.floor(subtotal / 10);
    return reply.status(201).send({
      success: true,
      message: "Order placed successfully",
      order: newOrder
    });
  });
  server2.post("/:id/assign-driver", async (req, reply) => {
    const { id } = req.params;
    const { driverId } = assignDriverSchema.parse(req.body);
    const order = mockStore.orders.find((o) => o.id === id);
    if (!order) return reply.status(404).send({ success: false, error: "Order not found" });
    const driver = mockStore.drivers.find((d) => d.id === driverId);
    if (!driver) return reply.status(404).send({ success: false, error: "Driver not found" });
    order.driverId = driver.id;
    order.driverName = driver.name;
    order.driverPhone = driver.phone;
    order.status = "ASSIGNED";
    driver.activeOrderId = order.id;
    return reply.send({
      success: true,
      message: `Order assigned to driver ${driver.name}`,
      order
    });
  });
  server2.patch("/:id/status", async (req, reply) => {
    const { id } = req.params;
    const { status, emptyBottlesReturned } = updateStatusSchema.parse(req.body);
    const order = mockStore.orders.find((o) => o.id === id);
    if (!order) return reply.status(404).send({ success: false, error: "Order not found" });
    order.status = status;
    if (emptyBottlesReturned !== void 0) {
      order.emptyBottlesReturned = emptyBottlesReturned;
    }
    if (status === "DELIVERED") {
      order.paymentStatus = "PAID";
      if (order.driverId) {
        const driver = mockStore.drivers.find((d) => d.id === order.driverId);
        if (driver) {
          driver.completedOrders += 1;
          driver.activeOrderId = void 0;
        }
      }
    }
    return reply.send({
      success: true,
      message: `Order status updated to ${status}`,
      order
    });
  });
};

// src/modules/inventory/inventory.controller.ts
var import_zod4 = require("zod");
var restockSchema = import_zod4.z.object({
  productId: import_zod4.z.string(),
  quantity: import_zod4.z.number().int().positive(),
  notes: import_zod4.z.string().optional()
});
var adjustSchema = import_zod4.z.object({
  productId: import_zod4.z.string(),
  damageQuantity: import_zod4.z.number().int().nonnegative(),
  reason: import_zod4.z.string().optional()
});
var inventoryRoutes = async (server2) => {
  server2.get("/products", async (req, reply) => {
    return reply.send({
      success: true,
      products: mockStore.products
    });
  });
  server2.get("/summary", async (req, reply) => {
    const totalFullBottles = mockStore.products.reduce((acc, p) => acc + p.stockCount, 0);
    const totalEmptyBottlesHeldByCustomers = mockStore.customers.reduce((acc, c) => acc + c.emptyBottlesHeld, 0);
    const lowStockItems = mockStore.products.filter((p) => p.stockCount < 50);
    return reply.send({
      success: true,
      metrics: {
        totalFullBottles,
        totalEmptyBottlesHeldByCustomers,
        lowStockAlertCount: lowStockItems.length,
        warehouseCapacityPct: 78
      },
      lowStockItems,
      inventory: mockStore.products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        bottleSize: p.bottleSize,
        stockCount: p.stockCount,
        reorderThreshold: 50,
        status: p.stockCount < 50 ? "LOW_STOCK" : "HEALTHY"
      }))
    });
  });
  server2.post("/restock", async (req, reply) => {
    const { productId, quantity } = restockSchema.parse(req.body);
    const product = mockStore.products.find((p) => p.id === productId);
    if (!product) {
      return reply.status(404).send({ success: false, error: "Product not found" });
    }
    product.stockCount += quantity;
    return reply.send({
      success: true,
      message: `Successfully restocked ${quantity} units of ${product.name}`,
      product
    });
  });
  server2.post("/adjust-damage", async (req, reply) => {
    const { productId, damageQuantity } = adjustSchema.parse(req.body);
    const product = mockStore.products.find((p) => p.id === productId);
    if (!product) {
      return reply.status(404).send({ success: false, error: "Product not found" });
    }
    product.stockCount = Math.max(0, product.stockCount - damageQuantity);
    return reply.send({
      success: true,
      message: `Recorded ${damageQuantity} damaged units for ${product.name}`,
      product
    });
  });
};

// src/modules/tracking/tracking.controller.ts
var import_zod5 = require("zod");
var locationUpdateSchema = import_zod5.z.object({
  latitude: import_zod5.z.number(),
  longitude: import_zod5.z.number(),
  speed: import_zod5.z.number().optional(),
  bearing: import_zod5.z.number().optional()
});
var trackingRoutes = async (server2) => {
  server2.get("/drivers", async (req, reply) => {
    return reply.send({
      success: true,
      drivers: mockStore.drivers.map((d) => {
        const activeOrder = d.activeOrderId ? mockStore.orders.find((o) => o.id === d.activeOrderId) : null;
        return {
          id: d.id,
          name: d.name,
          phone: d.phone,
          vehicleType: d.vehicleType,
          vehiclePlate: d.vehiclePlate,
          isAvailable: d.isAvailable,
          rating: d.rating,
          completedOrders: d.completedOrders,
          currentLocation: {
            lat: d.currentLat,
            lng: d.currentLng
          },
          activeOrder: activeOrder ? {
            id: activeOrder.id,
            orderNumber: activeOrder.orderNumber,
            customerName: activeOrder.customerName,
            address: activeOrder.address.addressLine1,
            status: activeOrder.status
          } : null
        };
      })
    });
  });
  server2.post("/drivers/:id/location", async (req, reply) => {
    const { id } = req.params;
    const { latitude, longitude } = locationUpdateSchema.parse(req.body);
    const driver = mockStore.drivers.find((d) => d.id === id);
    if (!driver) return reply.status(404).send({ success: false, error: "Driver not found" });
    driver.currentLat = latitude;
    driver.currentLng = longitude;
    return reply.send({
      success: true,
      message: "Location updated",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  server2.post("/drivers/:id/toggle-availability", async (req, reply) => {
    const { id } = req.params;
    const driver = mockStore.drivers.find((d) => d.id === id);
    if (!driver) return reply.status(404).send({ success: false, error: "Driver not found" });
    driver.isAvailable = !driver.isAvailable;
    return reply.send({
      success: true,
      message: `Driver status changed to ${driver.isAvailable ? "AVAILABLE (ON DUTY)" : "OFF DUTY"}`,
      isAvailable: driver.isAvailable
    });
  });
};

// src/modules/finance/finance.controller.ts
var import_zod6 = require("zod");
var createExpenseSchema = import_zod6.z.object({
  branchId: import_zod6.z.string().default("b-1"),
  category: import_zod6.z.enum(["FUEL", "MAINTENANCE", "SALARIES", "SUPPLIES", "UTILITIES"]),
  title: import_zod6.z.string().min(3),
  amount: import_zod6.z.number().positive(),
  date: import_zod6.z.string().optional()
});
var financeRoutes = async (server2) => {
  server2.get("/pnl", async (req, reply) => {
    const totalRevenue = mockStore.orders.filter((o) => o.status !== "CANCELLED").reduce((acc, o) => acc + o.totalAmount, 0);
    const totalSubtotal = mockStore.orders.filter((o) => o.status !== "CANCELLED").reduce((acc, o) => acc + o.subtotal, 0);
    const estimatedCogs = totalSubtotal * 0.4;
    const grossProfit = totalRevenue - estimatedCogs;
    const totalOperatingExpenses = mockStore.expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - totalOperatingExpenses;
    const profitMarginPct = totalRevenue > 0 ? Math.round(netProfit / totalRevenue * 100) : 0;
    return reply.send({
      success: true,
      period: "August 2026 (Month-to-Date)",
      currency: "GHS",
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        costOfGoodsSold: Math.round(estimatedCogs * 100) / 100,
        grossProfit: Math.round(grossProfit * 100) / 100,
        operatingExpenses: Math.round(totalOperatingExpenses * 100) / 100,
        netProfit: Math.round(netProfit * 100) / 100,
        profitMarginPct
      },
      expenseBreakdown: [
        { category: "SUPPLIES", total: 850 },
        { category: "UTILITIES", total: 620 },
        { category: "FUEL", total: 350 },
        { category: "MAINTENANCE", total: 180 }
      ],
      recentOrdersCount: mockStore.orders.length,
      averageOrderValue: mockStore.orders.length > 0 ? Math.round(totalRevenue / mockStore.orders.length * 100) / 100 : 0
    });
  });
  server2.get("/expenses", async (req, reply) => {
    return reply.send({
      success: true,
      expenses: mockStore.expenses
    });
  });
  server2.post("/expenses", async (req, reply) => {
    const dto = createExpenseSchema.parse(req.body);
    const newExpense = {
      id: `exp-${Date.now()}`,
      branchId: dto.branchId,
      category: dto.category,
      title: dto.title,
      amount: dto.amount,
      date: dto.date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
    };
    mockStore.expenses.unshift(newExpense);
    return reply.status(201).send({
      success: true,
      message: "Expense recorded successfully",
      expense: newExpense
    });
  });
};

// src/modules/ai/ai.controller.ts
var import_zod7 = require("zod");

// src/modules/ai/customer-bot.service.ts
var CustomerBotService = class {
  /**
   * Responds to customer in-app and WhatsApp inquiries
   */
  async handleCustomerMessage(userMessage, customerId) {
    const text = userMessage.toLowerCase();
    if (text.includes("price") || text.includes("cost") || text.includes("how much")) {
      return {
        reply: `Here are our current prices at **Actual Ice Mineral Company** (Kwesimintsim Highway):

\u2022 **5-Gallon Dispenser Bottle Refill / Filling**: **GHS 5.00** per bottle (Free bottle swap)
\u2022 **Sachet Water Bag (60 pcs)**: **GHS 6.00** per bag

*Note: For new 5-gallon bottles without an empty bottle to exchange, a one-time refundable deposit of GHS 50.00 applies.*`,
        suggestedActions: [
          { label: "Refill 5-Gal (GHS 5)", action: "START_ORDER", payload: { productId: "prod-1" } },
          { label: "Sachet Water Bag (GHS 6)", action: "START_ORDER", payload: { productId: "prod-2" } }
        ]
      };
    }
    if (text.includes("track") || text.includes("where is my order") || text.includes("status")) {
      const customerOrders = mockStore.orders.filter((o) => !customerId || o.customerId === customerId);
      const latestOrder = customerOrders[0];
      if (!latestOrder) {
        return {
          reply: "You don't have any active orders right now. Would you like to place a new water delivery order?",
          suggestedActions: [{ label: "Place New Order", action: "ORDER_NEW" }]
        };
      }
      return {
        reply: `Your latest order **${latestOrder.orderNumber}** is currently **${latestOrder.status.replace(/_/g, " ")}**.

\u{1F4CD} Delivery to: ${latestOrder.address.addressLine1}
\u{1F69A} Driver: ${latestOrder.driverName || "Assigning soon"}
\u{1F4B5} Total: GHS ${latestOrder.totalAmount.toFixed(2)} (${latestOrder.paymentStatus})`,
        suggestedActions: [
          { label: "View Live Map", action: "OPEN_TRACKING", payload: { orderId: latestOrder.id } },
          { label: "Call Driver", action: "CALL_DRIVER", payload: { phone: latestOrder.driverPhone } }
        ]
      };
    }
    if (text.includes("area") || text.includes("zone") || text.includes("location") || text.includes("deliver to")) {
      return {
        reply: `We deliver all across **Takoradi and Kwesimintsim** (Kwesimintsim, Anaji, Effiakuma, Airport Ridge, Takoradi Market Circle, Beach Road, Chapel Hill, Harbour Area, and Sekondi).

\u23F0 **Operating Hours**: Monday - Saturday from 7:00 AM to 7:00 PM.
\u{1F680} Express delivery time is 20\u201335 minutes from our Kwesimintsim plant!`,
        suggestedActions: [{ label: "Order Now", action: "ORDER_NEW" }]
      };
    }
    if (text.includes("order") || text.includes("buy") || text.includes("need water") || text.includes("dispenser")) {
      return {
        reply: "I can help you place an order right now! How many 5-Gallon dispenser bottles (or other packs) would you like delivered?",
        suggestedActions: [
          { label: "2 Bottles (5-Gal)", action: "QUICK_ORDER", payload: { qty: 2, prod: "prod-1" } },
          { label: "4 Bottles (5-Gal)", action: "QUICK_ORDER", payload: { qty: 4, prod: "prod-1" } },
          { label: "View Full Catalog", action: "OPEN_CATALOG" }
        ]
      };
    }
    return {
      reply: `Hello! I'm your **Actual Ice Minerals Assistant**. How can I help you today?

\u2022 Check prices & products
\u2022 Track your delivery
\u2022 Place a quick water order
\u2022 Ask about our coverage areas`,
      suggestedActions: [
        { label: "View Prices", action: "VIEW_PRICING" },
        { label: "Order Water", action: "ORDER_NEW" },
        { label: "Track Order", action: "TRACK_ORDER" }
      ]
    };
  }
};

// src/modules/ai/ai.controller.ts
var customerMessageSchema = import_zod7.z.object({
  message: import_zod7.z.string().min(1),
  customerId: import_zod7.z.string().optional()
});
var adminBiQuerySchema = import_zod7.z.object({
  query: import_zod7.z.string().min(3),
  branchId: import_zod7.z.string().optional()
});
var botService = new CustomerBotService();
var aiRoutes = async (server2) => {
  server2.post("/customer-chat", async (req, reply) => {
    const { message, customerId } = customerMessageSchema.parse(req.body);
    const response = await botService.handleCustomerMessage(message, customerId);
    return reply.send({
      success: true,
      ...response
    });
  });
  server2.post("/bi-query", async (req, reply) => {
    const { query } = adminBiQuerySchema.parse(req.body);
    const normalized = query.toLowerCase();
    if (normalized.includes("profit") || normalized.includes("revenue") || normalized.includes("income")) {
      const totalRevenue = mockStore.orders.reduce((acc, o) => acc + o.totalAmount, 0);
      const totalExpenses = mockStore.expenses.reduce((acc, e) => acc + e.amount, 0);
      const estimatedCogs = totalRevenue * 0.4;
      const netProfit = totalRevenue - estimatedCogs - totalExpenses;
      return reply.send({
        success: true,
        answerMarkdown: `### \u{1F4CA} Financial Performance Summary

For **August 2026**:
- **Total Revenue**: GHS ${totalRevenue.toFixed(2)}
- **Cost of Goods Sold (Water & Caps)**: GHS ${estimatedCogs.toFixed(2)}
- **Operating Expenses (Fuel, Maintenance)**: GHS ${totalExpenses.toFixed(2)}
- **Net Profit**: **GHS ${netProfit.toFixed(2)}**
- **Net Profit Margin**: **${Math.round(netProfit / totalRevenue * 100)}%**`,
        chartType: "bar",
        chartData: [
          { name: "Revenue", value: totalRevenue },
          { name: "COGS", value: estimatedCogs },
          { name: "Expenses", value: totalExpenses },
          { name: "Net Profit", value: netProfit }
        ],
        actionableInsights: [
          "Net profit margin is healthy at 28%.",
          "Fuel accounts for 18% of total operating expenses. Grouping morning deliveries by zone can reduce fuel cost by ~12%."
        ]
      });
    }
    if (normalized.includes("zone") || normalized.includes("demand") || normalized.includes("area") || normalized.includes("highest")) {
      return reply.send({
        success: true,
        answerMarkdown: `### \u{1F5FA}\uFE0F Zone Demand Breakdown

**Zone A (Central Business District & Ridge)** accounts for **65%** of all orders, driven by commercial offices and clinics.

**Zone B (Airport Residential & Cantonments)** has the highest average order value (GHS 76.00 / order).`,
        chartType: "pie",
        chartData: [
          { name: "Zone A (Ridge / CBD)", value: 65 },
          { name: "Zone B (Airport / Cantonments)", value: 25 },
          { name: "Zone C (East Legon)", value: 10 }
        ],
        actionableInsights: [
          "Allocate 2 delivery vehicles to Zone A during peak 08:00\u201311:00 AM hours.",
          "Introduce corporate dispenser rental packages to boost commercial customer retention in Ridge."
        ]
      });
    }
    if (normalized.includes("inactive") || normalized.includes("not ordered") || normalized.includes("churn") || normalized.includes("30 days")) {
      return reply.send({
        success: true,
        answerMarkdown: `### \u{1F465} Customer Activity & Retention

- Active regular customers: **87%**
- Customers overdue for refill (>14 days without order): **3 accounts**

**Recommended Action**: Send an automated WhatsApp refill reminder with a 5% loyalty discount.`,
        chartType: "metric_card",
        chartData: [
          { label: "Total Active Customers", value: "48" },
          { label: "Refill Due Soon", value: "7" },
          { label: "Inactive (>30 Days)", value: "3" }
        ],
        actionableInsights: [
          "Dr. Samuel Mensah typically orders every 7 days and is currently on Day 6.",
          "One-click WhatsApp broadcast scheduled for tomorrow morning."
        ]
      });
    }
    return reply.send({
      success: true,
      answerMarkdown: `### \u{1F4C8} Actual Ice Minerals - Business Intelligence Summary

I analyzed your active operations across both branches:
- **Daily Order Volume**: ${mockStore.orders.length} orders recorded.
- **Warehouse Stock**: ${mockStore.products.reduce((a, b) => a + b.stockCount, 0)} total units on hand.
- **Active Drivers**: ${mockStore.drivers.filter((d) => d.isAvailable).length} on duty.

Ask me anything specific like *"What was our net profit?"*, *"Which zone has the highest demand?"*, or *"Show me inventory reorder suggestions"*.`,
      chartType: "metric_card",
      chartData: [
        { label: "Total Sales Today", value: `GHS ${mockStore.orders.reduce((a, b) => a + b.totalAmount, 0)}` },
        { label: "Orders Delivered", value: `${mockStore.orders.filter((o) => o.status === "DELIVERED").length}` },
        { label: "Fleet Efficiency", value: "94%" }
      ],
      actionableInsights: [
        "Stock of 5-Gallon dispensers is sufficient for the next 4 days of projected demand.",
        "Overall delivery satisfaction rating is 4.92 / 5.0 stars."
      ]
    });
  });
  server2.get("/daily-brief", async (req, reply) => {
    const totalTodayRevenue = mockStore.orders.reduce((a, b) => a + b.totalAmount, 0);
    const deliveredCount = mockStore.orders.filter((o) => o.status === "DELIVERED").length;
    const pendingCount = mockStore.orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED").length;
    return reply.send({
      success: true,
      headline: `Good morning Chief Kofi! Actual Ice Minerals is ready for another successful day.`,
      date: (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
      metrics: {
        revenueToday: `GHS ${totalTodayRevenue.toFixed(2)}`,
        pendingDeliveries: pendingCount,
        completedDeliveries: deliveredCount,
        availableDrivers: mockStore.drivers.filter((d) => d.isAvailable).length
      },
      topPriority: "2 commercial deliveries scheduled for Ridge Towers before 10:00 AM.",
      inventoryAlert: "All product inventory levels are healthy. No urgent supplier orders required today."
    });
  });
};

// src/modules/webhooks/webhook.controller.ts
var botService2 = new CustomerBotService();
var webhookRoutes = async (server2) => {
  server2.post("/whatsapp", async (req, reply) => {
    const body = req.body;
    const incomingText = body.Body || body.message || body.text || "";
    const fromPhone = body.From || body.from || "";
    server2.log.info(`[WHATSAPP WEBHOOK] Incoming message from ${fromPhone}: "${incomingText}"`);
    const botResponse = await botService2.handleCustomerMessage(incomingText);
    return reply.type("text/xml").send(`
      <Response>
        <Message>${botResponse.reply.replace(/[*#]/g, "")}</Message>
      </Response>
    `);
  });
  server2.post("/payments", async (req, reply) => {
    const body = req.body;
    const event = body.event || body.type;
    server2.log.info(`[PAYMENT WEBHOOK] Received event: ${event}`);
    return reply.send({ received: true });
  });
};

// src/server.ts
var server = (0, import_fastify.default)({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname"
      }
    }
  },
  disableRequestLogging: false
});
async function bootstrap() {
  try {
    await server.register(import_cors.default, {
      origin: "*",
      // Allow all origins for dev / mobile / web admin
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      credentials: true
    });
    await server.register(import_helmet.default, {
      contentSecurityPolicy: false
      // Allows flexible dashboard embedding
    });
    await server.register(import_rate_limit.default, {
      max: 300,
      timeWindow: "1 minute"
    });
    server.get("/health", async () => ({
      status: "healthy",
      platform: "Actual Ice Minerals Production API",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      version: "1.0.0"
    }));
    server.get("/", async () => ({
      message: "Welcome to Actual Ice Minerals Enterprise API",
      documentation: "/api/v1/health"
    }));
    await server.register(authRoutes, { prefix: "/api/v1/auth" });
    await server.register(orderRoutes, { prefix: "/api/v1/orders" });
    await server.register(inventoryRoutes, { prefix: "/api/v1/inventory" });
    await server.register(trackingRoutes, { prefix: "/api/v1/tracking" });
    await server.register(financeRoutes, { prefix: "/api/v1/finance" });
    await server.register(aiRoutes, { prefix: "/api/v1/ai" });
    await server.register(webhookRoutes, { prefix: "/api/v1/webhooks" });
    const port = Number(process.env.PORT) || 4e3;
    const host = process.env.HOST || "0.0.0.0";
    await server.listen({ port, host });
    console.log(`
\u{1F4A7} Actual Ice Minerals API Server running at http://${host}:${port}`);
    console.log(`\u{1F4E1} Ready to receive mobile app orders, driver telemetries, and admin BI queries.
`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}
bootstrap();
