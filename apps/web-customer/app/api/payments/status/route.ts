// app/api/payments/status/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { PaystackService } from '@/lib/server/paystack';
import { sendPaidOrderNotifications } from '@/lib/server/notifications';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId');
  const reference = searchParams.get('reference');

  if (!orderId && !reference) {
    return NextResponse.json({ success: false, error: 'Missing orderId or reference parameter' }, { status: 400 });
  }

  let order = orderId ? db.findOrderById(orderId) : undefined;
  if (!order && reference) {
    order = db.findOrderByReference(reference);
  }

  if (!order) {
    return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
  }

  let payment = reference ? db.findPaymentByReference(reference) : db.findPaymentByOrderId(order.id);

  // If order is still pending and has a Paystack reference, check Paystack API directly (polling verification)
  if (order.paymentStatus === 'pending' && order.paystackReference) {
    const isMock = !process.env.PAYSTACK_SECRET_KEY || process.env.PAYSTACK_SECRET_KEY.includes('replace_with_your');
    
    if (!isMock) {
      const verifyRes = await PaystackService.verifyTransaction(order.paystackReference);
      if (verifyRes.status && verifyRes.data && verifyRes.data.status === 'success') {
        order.paymentStatus = 'paid';
        order.status = 'paid';
        db.saveOrder(order);

        if (payment) {
          payment.status = 'success';
          payment.verifiedAt = new Date().toISOString();
          payment.paystackResponse = verifyRes.data;
          db.savePayment(payment);
        }

        await sendPaidOrderNotifications(order, verifyRes.data.channel);
      }
    }
  }

  return NextResponse.json({
    success: true,
    order: {
      id: order.id,
      trackingNumber: order.trackingNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      totalAmount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      status: order.status,
      paystackReference: order.paystackReference,
      createdAt: order.createdAt,
    },
    payment: payment || null,
  });
}
