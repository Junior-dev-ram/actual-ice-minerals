// src/lib/server/notifications.ts
import { ServerOrderRecord, db } from './db';

const COMPANY_ADMIN_EMAIL = 'actualice3322@gmail.com';
const STORE_LOCATION = 'Kwesimintsim Highways, Opp. Risen Christ Church, Takoradi';
const STORE_PHONE = '0244927765';
const STORE_HOURS = 'Mon - Sat: 6:00 AM - 7:00 PM | Sun: 8:00 AM - 4:00 PM';

/**
 * 1. Notification sent when Order is PAID or PLACED
 */
export async function sendPaidOrderNotifications(order: ServerOrderRecord, paymentChannel?: string) {
  const totalItemCount = order.items.reduce((acc: number, curr: any) => acc + (curr.quantity || 1), 0);
  
  db.createAdminNotification({
    orderId: order.id,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    totalAmount: order.totalAmount,
    itemCount: totalItemCount,
    title: `💳 PAID Pickup Order #${order.id}!`,
    message: `${order.customerName} paid GH₵ ${order.totalAmount.toFixed(2)} (${paymentChannel || order.paymentMethod}). Order queued for pickup preparation at Kwesimintsim Depot.`,
    read: false,
  });

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) return;

  const itemsHtml = order.items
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

  const emailSubject = `🔔 [PICKUP ORDER PAID] #${order.id} (GH₵ ${order.totalAmount.toFixed(2)}) — Actual Ice Minerals`;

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
          
          <tr>
            <td style="background: linear-gradient(135deg, #0A3D62 0%, #1E6091 100%); padding: 24px; text-align: center; color: #FFFFFF; border-bottom: 3px solid #D4AF37;">
              <h2 style="margin: 0; font-size: 22px; font-weight: 800;">ACTUAL ICE MINERAL COMPANY</h2>
              <p style="margin: 4px 0 0 0; color: #F3E5AB; font-size: 13px; text-transform: uppercase; font-weight: 600;">Pickup Order Confirmation</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 28px;">
              <div style="background: #ECFDF5; border: 1px solid #6EE7B7; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <strong style="color: #065F46; font-size: 18px;">Order Reference: #${order.id}</strong>
                  <span style="background: #10B981; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">PAID ✓</span>
                </div>
                <div style="font-size: 13px; color: #047857;">Tracking Code: <strong>${order.trackingNumber}</strong></div>
                <div style="font-size: 13px; color: #047857;">Status: <strong>Preparing for Pickup (Ready in ~15-20 mins)</strong></div>
              </div>

              <!-- Pickup Location Notice -->
              <div style="background: #EFF6FF; border: 1.5px solid #3B82F6; border-radius: 12px; padding: 14px 16px; margin-bottom: 20px;">
                <h4 style="margin: 0 0 6px 0; color: #1E3A8A; font-size: 14px;">📍 Store Pickup Location</h4>
                <p style="margin: 0; font-size: 13px; color: #1E40AF; line-height: 1.5;">
                  <strong>${STORE_LOCATION}</strong><br />
                  📞 Hotline: <a href="tel:${STORE_PHONE}" style="color: #1E40AF; font-weight: 700;">${STORE_PHONE}</a><br />
                  🕒 Store Hours: ${STORE_HOURS}
                </p>
                <p style="margin: 8px 0 0 0; font-size: 12px; color: #475569;">
                  <em>This order is for pickup only — you will receive an email as soon as staff marks it ready for collection.</em>
                </p>
              </div>

              <!-- Customer Details -->
              <h3 style="color: #0A3D62; font-size: 15px; margin: 0 0 10px 0; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px;">
                👤 Customer Details
              </h3>
              <table style="width: 100%; font-size: 13px; line-height: 1.6; margin-bottom: 20px;">
                <tr>
                  <td style="color: #64748B; width: 130px;">Name:</td>
                  <td style="font-weight: 700; color: #0F172A;">${order.customerName}</td>
                </tr>
                <tr>
                  <td style="color: #64748B;">Phone:</td>
                  <td style="font-weight: 700; color: #0A3D62;"><a href="tel:${order.customerPhone}" style="color: #0A3D62;">${order.customerPhone}</a></td>
                </tr>
                <tr>
                  <td style="color: #64748B;">Email:</td>
                  <td style="color: #0F172A;">${order.customerEmail || 'Not provided'}</td>
                </tr>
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
                    <td style="text-align: right; color: #0F172A;">GH₵ ${order.subtotal.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B;">Store Pickup:</td>
                    <td style="text-align: right; color: #10B981; font-weight: 700;">FREE (0.00)</td>
                  </tr>
                  ${order.discount > 0 ? `<tr><td style="color: #10B981;">Discount:</td><td style="text-align: right; color: #10B981;">-GH₵ ${order.discount.toFixed(2)}</td></tr>` : ''}
                  <tr style="font-size: 16px; font-weight: 800; border-top: 1px solid #CBD5E1;">
                    <td style="padding-top: 8px; color: #0A3D62;">Paid Total:</td>
                    <td style="padding-top: 8px; text-align: right; color: #10B981;">GH₵ ${order.totalAmount.toFixed(2)}</td>
                  </tr>
                </table>
              </div>

              <div style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/tracking?id=${order.id}" style="background: #0A3D62; color: #FFFFFF; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; display: inline-block; font-size: 14px;">
                  View Live Pickup Status →
                </a>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background-color: #F1F5F9; padding: 14px 20px; text-align: center; color: #64748B; font-size: 11px; border-top: 1px solid #E2E8F0;">
              Actual Ice Mineral Company • ${STORE_LOCATION}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const recipients = [{ email: COMPANY_ADMIN_EMAIL, name: 'Actual Ice Store Depot' }];
    if (order.customerEmail && order.customerEmail.includes('@')) {
      recipients.push({ email: order.customerEmail, name: order.customerName });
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
    console.log(`✅ [ORDER CONFIRMATION EMAIL] Sent to ${COMPANY_ADMIN_EMAIL} and ${order.customerEmail}`);
  } catch (err) {
    console.warn('⚠️ [Order Confirmation Email Warning]:', err);
  }
}

/**
 * 2. Notification sent to customer when staff marks order as "ready_for_pickup"
 */
export async function sendOrderReadyForPickupNotification(order: ServerOrderRecord) {
  if (!order.customerEmail || !order.customerEmail.includes('@')) return;
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) return;

  const itemsHtml = order.items
    .map(
      (i: any) => `
      <tr style="border-bottom: 1px solid #E2E8F0;">
        <td style="padding: 10px 8px; font-weight: 600; color: #0F172A;">${i.quantity}x ${i.productName || i.product?.name}</td>
        <td style="padding: 10px 8px; text-align: right; font-weight: 700; color: #0A3D62;">GH₵ ${(i.subtotal || i.unitPrice * i.quantity || 0).toFixed(2)}</td>
      </tr>
    `
    )
    .join('');

  const emailSubject = `🎉 Your Actual Ice Order #${order.id} is READY for Pickup!`;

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
          
          <tr>
            <td style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 24px; text-align: center; color: #FFFFFF;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 800;">🎉 READY FOR PICKUP!</h1>
              <p style="margin: 6px 0 0 0; color: #ECFDF5; font-size: 14px; font-weight: 600;">Your purified water order is packed & waiting for you</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 28px;">
              <p style="font-size: 16px; color: #0F172A; margin: 0 0 16px 0;">
                Hello <strong>${order.customerName}</strong>,
              </p>
              <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
                Great news! Our team at Kwesimintsim Depot has packed and verified your mineral water order <strong>#${order.id}</strong>. It is ready for collection now.
              </p>

              <!-- Pickup Details Banner -->
              <div style="background: #F0FDF4; border: 2px solid #86EFAC; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
                <h3 style="margin: 0 0 8px 0; color: #166534; font-size: 16px;">📍 Where to Collect Your Order:</h3>
                <div style="font-size: 14px; color: #14532D; line-height: 1.6;">
                  <strong>Actual Ice Mineral Company</strong><br />
                  ${STORE_LOCATION}<br />
                  📞 Hotline: <strong><a href="tel:${STORE_PHONE}" style="color: #166534;">${STORE_PHONE}</a></strong><br />
                  🕒 Store Hours: ${STORE_HOURS}
                </div>
              </div>

              <!-- Order Summary -->
              <h4 style="color: #0A3D62; font-size: 14px; margin: 0 0 8px 0;">Items Packed:</h4>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 24px;">
                ${itemsHtml}
              </table>

              <div style="text-align: center; margin-bottom: 16px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/tracking?id=${order.id}" style="background: #10B981; color: #FFFFFF; font-weight: bold; text-decoration: none; padding: 14px 28px; border-radius: 10px; display: inline-block; font-size: 15px;">
                  Show Pickup Receipt at Counter →
                </a>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background-color: #F1F5F9; padding: 14px 20px; text-align: center; color: #64748B; font-size: 11px; border-top: 1px solid #E2E8F0;">
              Actual Ice Mineral Company • Takoradi, Ghana
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Actual Ice Mineral Co.', email: process.env.FROM_EMAIL || 'junior0247860585@gmail.com' },
        to: [{ email: order.customerEmail, name: order.customerName }],
        subject: emailSubject,
        htmlContent: emailHtml,
      }),
    });
    console.log(`✅ [ORDER READY NOTIFICATION SENT] to ${order.customerEmail} for Order #${order.id}`);
  } catch (err) {
    console.warn('⚠️ [Ready Notification Email Warning]:', err);
  }
}
