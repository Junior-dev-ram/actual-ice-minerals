// app/api/admin/staff/route.ts
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db, UserRecord } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

function checkAdminAuth(request: Request): { isAuthorized: boolean; adminUser?: UserRecord; error?: string } {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { isAuthorized: false, error: 'Unauthorized: missing bearer token' };
  }

  const token = authHeader.substring(7);
  const payload = verifyUserToken(token);

  if (!payload || payload.role !== 'admin') {
    return { isAuthorized: false, error: 'Forbidden: Admin privilege required' };
  }

  const admin = db.findUserById(payload.userId);
  return { isAuthorized: true, adminUser: admin };
}

export async function GET(request: Request) {
  const auth = checkAdminAuth(request);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  const users = await db.getUsers();
  const staffList = users
    .filter((u) => u.role === 'admin' || u.role === 'staff')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      location: u.location,
      role: u.role,
      permissions: u.permissions,
      status: u.status,
      createdAt: u.createdAt,
    }));

  return NextResponse.json({ success: true, staff: staffList });
}

export async function POST(request: Request) {
  const auth = checkAdminAuth(request);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const { name, email, phone, password, role, permissions } = await request.json();

    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password (min 8 characters) are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = db.findUserByEmail(cleanEmail);
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A user with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newStaff: UserRecord = {
      id: `usr_staff_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: cleanEmail,
      phone: phone?.trim() || '+233 24 000 0000',
      name: name.trim(),
      location: 'Kwesimintsim Depot, Takoradi',
      passwordHash,
      role: role === 'admin' ? 'admin' : 'staff',
      permissions: Array.isArray(permissions) ? permissions : ['manage_orders', 'view_metrics'],
      emailVerified: true,
      status: 'active',
      failedLoginAttempts: 0,
      lockoutUntil: null,
      loyaltyPoints: 0,
      referralCode: 'STAFF' + Math.floor(100 + Math.random() * 900),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.saveUser(newStaff);

    db.logAuthEvent({
      userId: auth.adminUser?.id || null,
      email: cleanEmail,
      eventType: 'STAFF_CREATED',
      ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: request.headers.get('user-agent') || 'Unknown',
      details: `Admin created ${newStaff.role} account for ${name} (${cleanEmail}).`,
    });

    return NextResponse.json({
      success: true,
      message: `Staff account created successfully for ${name}.`,
      staff: {
        id: newStaff.id,
        name: newStaff.name,
        email: newStaff.email,
        phone: newStaff.phone,
        role: newStaff.role,
        permissions: newStaff.permissions,
        status: newStaff.status,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Failed to create staff account.' }, { status: 500 });
  }
}
