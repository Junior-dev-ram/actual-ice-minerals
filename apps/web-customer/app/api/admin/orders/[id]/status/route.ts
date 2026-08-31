// app/api/admin/orders/[id]/status/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';
import { sendOrderReadyForPickupNotification } from '@/lib/server/notifications';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized: missing token' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyUserToken(token);

    if (!payload || (payload.role !== 'admin' && payload.role !== 'staff')) {
      return NextResponse.json({ success: false, error: 'Forbidden: Staff access required' }, { status: 403 });
    }

    const { id } = await params;
    const order = db.findOrderById(id);

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    const { status } = await request.json();

    const validStatuses = ['pending', 'paid', 'preparing', 'ready_for_pickup', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ success: false, error: `Invalid status: ${status}` }, { status: 400 });
    }

    const previousStatus = order.status;
    order.status = status;
    order.updatedAt = new Date().toISOString();

    if (status === 'ready_for_pickup') {
      order.readyAt = new Date().toISOString();
      // Automatically send "Ready for Pickup" notification email to customer
      await sendOrderReadyForPickupNotification(order);
    } else if (status === 'completed') {
      order.completedAt = new Date().toISOString();
    }

    db.saveOrder(order);

    return NextResponse.json({
      success: true,
      message: `Order #${order.id} status updated to ${status}.`,
      order,
    });
  } catch (err: any) {
    console.error('Update status API error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
