// app/api/webhooks/paystack/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { PaystackService } from '@/lib/server/paystack';
import { sendPaidOrderNotifications } from '@/lib/server/notifications';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-paystack-signature');

    // 1. Critical Security: Verify Paystack HMAC-SHA512 Signature
    const isAuthentic = PaystackService.verifyWebhookSignature(rawBody, signature);
    
    // In dev test environment or valid signature
    const isDev = process.env.NODE_ENV === 'development';
    if (!isAuthentic && !isDev) {
      console.warn('⚠️ [PAYSTACK WEBHOOK] Invalid signature attempt rejected.');
      return NextResponse.json({ success: false, error: 'Invalid webhook signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const data = payload.data;

    console.log(`🔔 [PAYSTACK WEBHOOK RECEIVED]: Event=${event}, Reference=${data?.reference}, Status=${data?.status}`);

    if (event === 'charge.success') {
      const reference = data.reference;
      const amountInGhs = (data.amount || 0) / 100;
      const channel = data.channel; // 'mobile_money', 'card', 'bank_transfer'
      const customerEmail = data.customer?.email || data.metadata?.customerEmail || '';
      const orderId = data.metadata?.orderId;

      // Find the order
      let order = orderId ? db.findOrderById(orderId) : undefined;
      if (!order && reference) {
        order = db.findOrderByReference(reference);
      }

      // Record / Update Payment Record
      const existingPayment = db.findPaymentByReference(reference);
      if (existingPayment) {
        existingPayment.status = 'success';
        existingPayment.verifiedAt = new Date().toISOString();
        existingPayment.paystackResponse = data;
        db.savePayment(existingPayment);
      } else {
        db.savePayment({
          id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          orderId: order?.id || orderId || 'UNKNOWN',
          paystackReference: reference,
          channel: channel === 'mobile_money' ? 'momo' : channel === 'bank_transfer' ? 'bank' : 'card',
          amount: amountInGhs,
          currency: data.currency || 'GHS',
          status: 'success',
          customerEmail,
          customerPhone: data.customer?.phone || data.metadata?.customerPhone,
          provider: data.authorization?.bank || data.authorization?.brand || channel,
          paystackResponse: data,
          createdAt: new Date().toISOString(),
          verifiedAt: new Date().toISOString(),
        });
      }

      // Update Order Status to Paid and Confirmed
      if (order) {
        const wasAlreadyPaid = order.paymentStatus === 'paid';
        order.paymentStatus = 'paid';
        order.status = 'paid';
        order.paystackReference = reference;
        db.saveOrder(order);

        console.log(`✅ [PAYSTACK ORDER PAID]: Order #${order.id} marked as PAID.`);

        // Trigger Order Confirmation Email and Admin Notification only once
        if (!wasAlreadyPaid) {
          await sendPaidOrderNotifications(order, channel);
        }
      }
    } else if (event === 'charge.failed') {
      const reference = data.reference;
      const orderId = data.metadata?.orderId;

      let order = orderId ? db.findOrderById(orderId) : undefined;
      if (!order && reference) {
        order = db.findOrderByReference(reference);
      }

      if (order) {
        order.paymentStatus = 'failed';
        db.saveOrder(order);
        console.log(`❌ [PAYSTACK ORDER PAYMENT FAILED]: Order #${order.id}`);
      }

      const existingPayment = db.findPaymentByReference(reference);
      if (existingPayment) {
        existingPayment.status = 'failed';
        existingPayment.paystackResponse = data;
        db.savePayment(existingPayment);
      }
    }

    return NextResponse.json({ success: true, message: 'Webhook processed' }, { status: 200 });
  } catch (err: any) {
    console.error('❌ [Paystack Webhook Handler Error]:', err);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
