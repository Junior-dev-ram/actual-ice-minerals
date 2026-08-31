// src/lib/server/paystack.ts
import crypto from 'crypto';

export interface InitializePaystackParams {
  email: string;
  amountInGhs: number;
  reference: string;
  callbackUrl?: string;
  channels?: ('mobile_money' | 'card' | 'bank_transfer')[];
  metadata?: {
    orderId: string;
    customerName: string;
    customerPhone: string;
    channelChosen?: string;
    momoNetwork?: string;
    [key: string]: any;
  };
}

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    id: number;
    domain: string;
    status: 'success' | 'failed' | 'abandoned' | 'ongoing';
    reference: string;
    amount: number; // in subunits (pesewas)
    gateway_response: string;
    paid_at: string;
    channel: string;
    currency: string;
    ip_address: string;
    metadata?: any;
    customer?: {
      id: number;
      email: string;
      customer_code: string;
      phone?: string;
    };
    authorization?: {
      channel: string;
      bank?: string;
      brand?: string;
      last4?: string;
    };
  };
}

export class PaystackService {
  private static getSecretKey(): string {
    const key = process.env.PAYSTACK_SECRET_KEY || 'sk_test_actualice_replace_with_your_paystack_secret_key';
    return key.trim();
  }

  public static getPublicKey(): string {
    return (process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_actualice_replace_with_your_paystack_public_key').trim();
  }

  /**
   * Initialize a Paystack transaction for GHS Mobile Money, Bank Transfer, or Cards
   */
  public static async initializeTransaction(params: InitializePaystackParams): Promise<PaystackInitResponse> {
    const secretKey = this.getSecretKey();
    
    // Paystack amounts are in pesewas (1 GHS = 100 pesewas)
    const amountInPesewas = Math.round(params.amountInGhs * 100);

    const payload: any = {
      email: params.email,
      amount: amountInPesewas,
      currency: 'GHS',
      reference: params.reference,
      callback_url: params.callbackUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/order-confirmation?orderId=${params.metadata?.orderId}&reference=${params.reference}`,
      metadata: params.metadata,
    };

    if (params.channels && params.channels.length > 0) {
      payload.channels = params.channels;
    }

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.error('[Paystack Init Error]:', err);
      return {
        status: false,
        message: err.message || 'Network error connecting to Paystack API',
      };
    }
  }

  /**
   * Verify transaction status with Paystack REST API
   */
  public static async verifyTransaction(reference: string): Promise<PaystackVerifyResponse> {
    const secretKey = this.getSecretKey();

    try {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.error('[Paystack Verify Error]:', err);
      return {
        status: false,
        message: err.message || 'Error verifying Paystack transaction',
      };
    }
  }

  /**
   * Verify Paystack Webhook HMAC-SHA512 Signature
   */
  public static verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
    if (!signatureHeader) return false;
    const secretKey = this.getSecretKey();

    try {
      const hash = crypto
        .createHmac('sha512', secretKey)
        .update(rawBody)
        .digest('hex');

      return hash === signatureHeader;
    } catch (err) {
      console.error('[Paystack Signature Verification Error]:', err);
      return false;
    }
  }
}
