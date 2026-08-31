// app/api/payments/initialize/route.ts
import { NextResponse } from 'next/server';
import { db, ServerOrderRecord } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';
import { PaystackService } from '@/lib/server/paystack';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    let userId: string | undefined = undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const payload = verifyUserToken(authHeader.substring(7));
      if (payload) {
        userId = payload.userId;
      }
    }

    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      items,
      subtotal,
      deliveryFee,
      discount,
      totalAmount,
      deliveryType,
      deliveryAddress,
      deliveryLandmark,
      preferredTime,
      specialInstructions,
      paymentChannel, // 'momo' | 'bank' | 'card' | 'pod_cash'
      momoNetwork,    // 'MTN' | 'Telecel' | 'AirtelTigo'
      momoNumber,
    } = body;

    if (!customerName || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Customer name, phone number, and items are required.' },
        { status: 400 }
      );
    }

    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const trackingNumber = `TRK-AIM-${Math.floor(1000 + Math.random() * 9000)}`;
    const paystackReference = `PAY_AIM_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const isPod = paymentChannel === 'pod_cash';

    // 1. Create Pending Order in Database
    const newOrder: ServerOrderRecord = {
      id: orderId,
      trackingNumber,
      customerId: userId,
      customerName,
      customerPhone,
      customerEmail: customerEmail || `${customerPhone.replace(/\D/g, '')}@actualice.com`,
      items,
      subtotal: subtotal || 0,
      deliveryFee: 0,
      discount: discount || 0,
      totalAmount: totalAmount || 0,
      deliveryType: 'pickup',
      pickupLocation: 'Kwesimintsim Highways Main Plant, Takoradi',
      specialInstructions: specialInstructions || '',
      paymentMethod: isPod ? 'pod_cash' : `paystack_${paymentChannel}`,
      paymentStatus: 'pending',
      paystackReference: isPod ? undefined : paystackReference,
      status: 'pending',
      createdAt: timestamp,
    };

    db.saveOrder(newOrder);

    // If Pay on Delivery, no Paystack initialization required
    if (isPod) {
      db.savePayment({
        id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        orderId: newOrder.id,
        paystackReference: `POD_${newOrder.id}`,
        channel: 'pod_cash',
        amount: newOrder.totalAmount,
        currency: 'GHS',
        status: 'pending',
        customerEmail: newOrder.customerEmail || '',
        customerPhone: newOrder.customerPhone,
        provider: 'Cash On Delivery',
        createdAt: timestamp,
      });

      return NextResponse.json({
        success: true,
        isPod: true,
        order: newOrder,
        message: 'Order created for Pay on Delivery.',
      });
    }

    // 2. Save Payment Record as 'pending'
    db.savePayment({
      id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      orderId: newOrder.id,
      paystackReference,
      channel: paymentChannel as any,
      amount: newOrder.totalAmount,
      currency: 'GHS',
      status: 'pending',
      customerEmail: newOrder.customerEmail || '',
      customerPhone: newOrder.customerPhone,
      provider: paymentChannel === 'momo' ? momoNetwork : paymentChannel === 'bank' ? 'Bank Transfer' : 'Card',
      createdAt: timestamp,
    });

    // 3. Initialize Paystack Transaction
    const channelMap: Record<string, ('mobile_money' | 'card' | 'bank_transfer')[]> = {
      momo: ['mobile_money'],
      bank: ['bank_transfer'],
      card: ['card'],
      all: ['mobile_money', 'card', 'bank_transfer'],
    };

    const paystackRes = await PaystackService.initializeTransaction({
      email: newOrder.customerEmail || 'orders@actualice.com',
      amountInGhs: newOrder.totalAmount,
      reference: paystackReference,
      channels: channelMap[paymentChannel] || ['mobile_money', 'card', 'bank_transfer'],
      metadata: {
        orderId: newOrder.id,
        customerName: newOrder.customerName,
        customerPhone: newOrder.customerPhone,
        channelChosen: paymentChannel,
        momoNetwork: momoNetwork || '',
        momoNumber: momoNumber || '',
      },
    });

    if (!paystackRes.status || !paystackRes.data) {
      // In dev fallback mode if test key is mock
      const isTestMock = !process.env.PAYSTACK_SECRET_KEY || process.env.PAYSTACK_SECRET_KEY.includes('replace_with_your');
      const fallbackUrl = `/order-confirmation?orderId=${newOrder.id}&reference=${paystackReference}&mock=true`;

      return NextResponse.json({
        success: true,
        isMock: isTestMock,
        order: newOrder,
        paymentReference: paystackReference,
        authorizationUrl: isTestMock ? fallbackUrl : (paystackRes.data?.authorization_url || fallbackUrl),
        accessCode: paystackRes.data?.access_code || 'TEST_ACCESS_CODE',
        message: paystackRes.message || 'Payment initialized.',
      });
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      paymentReference: paystackReference,
      authorizationUrl: paystackRes.data.authorization_url,
      accessCode: paystackRes.data.access_code,
      message: 'Paystack payment initialized successfully.',
    });
  } catch (err: any) {
    console.error('❌ [Payment Initialization Error]:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to initialize payment' },
      { status: 500 }
    );
  }
}
