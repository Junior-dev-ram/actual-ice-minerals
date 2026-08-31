// app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { db, ServerOrderRecord } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

const COMPANY_ADMIN_EMAIL = 'actualice3322@gmail.com';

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
      paymentMethod,
    } = body;

    if (!customerName || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Customer name, phone number, and items are required.' },
        { status: 400 }
      );
    }

    const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const trackingNumber = `TRK-AIM-${Math.floor(1000 + Math.random() * 9000)}`;
    const timestamp = new Date().toISOString();

    const newOrder: ServerOrderRecord = {
      id: orderId,
      trackingNumber,
      customerId: userId,
      customerName,
      customerPhone,
      customerEmail,
      items,
      subtotal: subtotal || 0,
      deliveryFee: 0,
      discount: discount || 0,
      totalAmount: totalAmount || 0,
      deliveryType: 'pickup',
      pickupLocation: 'Kwesimintsim Highways Main Purification Plant, Takoradi',
      specialInstructions: specialInstructions || '',
      paymentMethod: paymentMethod || 'pod_cash',
      paymentStatus: paymentMethod?.startsWith('online') || paymentMethod?.startsWith('paystack') ? 'paid' : 'pending',
      status: paymentMethod?.startsWith('online') || paymentMethod?.startsWith('paystack') ? 'paid' : 'pending',
      createdAt: timestamp,
    };

    // 1. Save order to database
    db.saveOrder(newOrder);

    // 2. Create Admin Notification
    const totalItemCount = items.reduce((acc: number, curr: any) => acc + (curr.quantity || 1), 0);
    db.createAdminNotification({
      orderId: newOrder.id,
      customerName: newOrder.customerName,
      customerPhone: newOrder.customerPhone,
      totalAmount: newOrder.totalAmount,
      itemCount: totalItemCount,
      title: `💧 New Pickup Order #${newOrder.id}!`,
      message: `${newOrder.customerName} ordered ${totalItemCount} items (GH₵ ${newOrder.totalAmount.toFixed(2)}) for store pickup.`,
      read: false,
    });

    // 3. Send Order Confirmation Email to Company Inbox (actualice3322@gmail.com)
    const itemsHtml = items
      .map(
        (i: any) => `
        <tr style="border-bottom: 1px solid #E2E8F0;">
          <td style="padding: 10px 8px; font-weight: 600; color: #0F172A;">${i.quantity}x ${i.productName || i.product?.name}</td>
          <td style="padding: 10px 8px; text-align: center; color: #64748B;">${i.category || i.product?.category || 'Mineral Water'}</td>
          <td style="padding: 10px 8px; text-align: right; font-weight: 700; color: #0A3D62;">GH₵ ${(i.subtotal || i.unitPrice * i.quantity || 0).toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    const emailSubject = `🔔 New Order Placed: #${newOrder.id} (GH₵ ${newOrder.totalAmount.toFixed(2)}) — Actual Ice Minerals`;

    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${emailSubject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0F172A; font-family: 'Plus Jakarta Sans', Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0F172A; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 560px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.3);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #0A3D62 0%, #1E6091 100%); padding: 24px; text-align: center; color: #FFFFFF; border-bottom: 3px solid #D4AF37;">
              <h2 style="margin: 0; font-size: 22px; font-weight: 800;">ACTUAL ICE MINERAL COMPANY</h2>
              <p style="margin: 4px 0 0 0; color: #F3E5AB; font-size: 13px; text-transform: uppercase; font-weight: 600;">Incoming Dispatch Order Notification</p>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 24px 28px;">
              <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <strong style="color: #0A3D62; font-size: 18px;">Order Reference: #${newOrder.id}</strong>
                </div>
                <div style="font-size: 13px; color: #64748B;">Tracking Number: <strong>${newOrder.trackingNumber}</strong></div>
                <div style="font-size: 13px; color: #64748B;">Placed At: ${new Date(timestamp).toLocaleString()}</div>
              </div>

              <!-- Customer Details -->
              <h3 style="color: #0A3D62; font-size: 15px; margin: 0 0 10px 0; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px;">
                👤 Customer Information
              </h3>
              <table style="width: 100%; font-size: 13px; line-height: 1.6; margin-bottom: 20px;">
                <tr>
                  <td style="color: #64748B; width: 130px;">Name:</td>
                  <td style="font-weight: 700; color: #0F172A;">${newOrder.customerName}</td>
                </tr>
                <tr>
                  <td style="color: #64748B;">Phone:</td>
                  <td style="font-weight: 700; color: #0A3D62;"><a href="tel:${newOrder.customerPhone}" style="color: #0A3D62;">${newOrder.customerPhone}</a></td>
                </tr>
                <tr>
                  <td style="color: #64748B;">Email:</td>
                  <td style="color: #0F172A;">${newOrder.customerEmail || 'Not provided'}</td>
                </tr>
                <tr>
                  <td style="color: #64748B;">Pickup Location:</td>
                  <td style="font-weight: 600; color: #0F172A;">${newOrder.pickupLocation}</td>
                </tr>
                ${newOrder.specialInstructions ? `<tr><td style="color: #64748B;">Notes:</td><td style="color: #D97706; font-style: italic;">${newOrder.specialInstructions}</td></tr>` : ''}
              </table>

              <!-- Order Items Table -->
              <h3 style="color: #0A3D62; font-size: 15px; margin: 0 0 10px 0; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px;">
                📦 Items Ordered
              </h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
                <thead>
                  <tr style="background: #F1F5F9; text-align: left; color: #475569;">
                    <th style="padding: 8px;">Item</th>
                    <th style="padding: 8px; text-align: center;">Type</th>
                    <th style="padding: 8px; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>

              <!-- Financial Summary -->
              <div style="background: #F8FAFC; border-radius: 10px; padding: 14px 18px; margin-bottom: 24px;">
                <table style="width: 100%; font-size: 13px; line-height: 1.8;">
                  <tr>
                    <td style="color: #64748B;">Subtotal:</td>
                    <td style="text-align: right; color: #0F172A;">GH₵ ${newOrder.subtotal.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B;">Delivery Fee:</td>
                    <td style="text-align: right; color: #0F172A;">${newOrder.deliveryFee === 0 ? 'FREE' : `GH₵ ${newOrder.deliveryFee.toFixed(2)}`}</td>
                  </tr>
                  ${newOrder.discount > 0 ? `<tr><td style="color: #10B981;">Discount:</td><td style="text-align: right; color: #10B981;">-GH₵ ${newOrder.discount.toFixed(2)}</td></tr>` : ''}
                  <tr style="font-size: 16px; font-weight: 800; border-top: 1px solid #CBD5E1;">
                    <td style="padding-top: 8px; color: #0A3D62;">Total Amount:</td>
                    <td style="padding-top: 8px; text-align: right; color: #0A3D62;">GH₵ ${newOrder.totalAmount.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B; font-size: 12px;">Payment Method:</td>
                    <td style="text-align: right; font-weight: 700; color: ${newOrder.paymentStatus === 'paid' ? '#10B981' : '#D97706'}; font-size: 12px;">
                      ${newOrder.paymentMethod === 'online_momo' ? '📱 Mobile Money (Paid Online)' : '💵 Pay on Delivery'}
                    </td>
                  </tr>
                </table>
              </div>

              <div style="text-align: center;">
                <a href="http://localhost:3000/admin" style="background: #0A3D62; color: #FFFFFF; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; display: inline-block; font-size: 14px;">
                  Open Admin Dispatch Operations →
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F1F5F9; padding: 14px 20px; text-align: center; color: #64748B; font-size: 11px; border-top: 1px solid #E2E8F0;">
              Actual Ice Mineral Company • Kwesimintsim Highways, Opp. Risen Christ Church, Takoradi
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // Attempt email delivery to actualice3322@gmail.com via Brevo API
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (brevoApiKey) {
      try {
        const recipients = [{ email: COMPANY_ADMIN_EMAIL, name: 'Actual Ice Admin Dispatch' }];
        if (newOrder.customerEmail && newOrder.customerEmail.includes('@')) {
          recipients.push({ email: newOrder.customerEmail, name: newOrder.customerName });
        }

        await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            sender: { name: 'Actual Ice Mineral Co.', email: process.env.FROM_EMAIL || 'junior0247860585@gmail.com' },
            to: recipients,
            subject: emailSubject,
            htmlContent: emailHtml,
          }),
        });
        console.log(`✅ [ORDER CONFIRMATION EMAIL] Sent to ${COMPANY_ADMIN_EMAIL} for Order #${newOrder.id}`);
      } catch (err) {
        console.warn('⚠️ [Order Email Warning]:', err);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Order placed successfully!',
      order: newOrder,
    });
  } catch (err: any) {
    console.error('[Create Order API Error]:', err);
    return NextResponse.json(
      { success: false, error: 'Internal error processing order.' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const orders = db.getOrders();
  return NextResponse.json({ success: true, orders });
}
