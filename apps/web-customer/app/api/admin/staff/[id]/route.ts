// app/api/admin/staff/[id]/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyUserToken(token);

    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { id } = await params;
    const targetUser = db.findUserById(id);

    if (!targetUser) {
      return NextResponse.json({ success: false, error: 'Staff account not found.' }, { status: 404 });
    }

    const { status, permissions, role } = await request.json();

    if (status && (status === 'active' || status === 'deactivated')) {
      targetUser.status = status;
    }

    if (permissions && Array.isArray(permissions)) {
      targetUser.permissions = permissions;
    }

    if (role && (role === 'admin' || role === 'staff')) {
      targetUser.role = role;
    }

    db.saveUser(targetUser);

    db.logAuthEvent({
      userId: payload.userId,
      email: targetUser.email,
      eventType: 'STAFF_STATUS_CHANGED',
      ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: `Admin changed status of ${targetUser.name} to ${targetUser.status}.`,
    });

    return NextResponse.json({
      success: true,
      message: `Staff account updated. Status: ${targetUser.status}`,
      staff: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        permissions: targetUser.permissions,
        status: targetUser.status,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
