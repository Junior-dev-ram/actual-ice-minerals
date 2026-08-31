// app/api/admin/notifications/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

function checkStaffAuth(request: Request): boolean {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;

  const token = authHeader.substring(7);
  const payload = verifyUserToken(token);
  return !!payload && (payload.role === 'admin' || payload.role === 'staff');
}

export async function GET(request: Request) {
  if (!checkStaffAuth(request)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const notifications = db.getAdminNotifications();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return NextResponse.json({
    success: true,
    notifications,
    unreadCount,
  });
}

export async function PATCH(request: Request) {
  if (!checkStaffAuth(request)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id, markAllRead } = await request.json();

    if (markAllRead) {
      db.markAllAdminNotificationsRead();
      return NextResponse.json({ success: true, message: 'All notifications marked as read' });
    }

    if (id) {
      db.markAdminNotificationRead(id);
      return NextResponse.json({ success: true, message: 'Notification marked as read' });
    }

    return NextResponse.json({ success: false, error: 'Invalid request payload' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
