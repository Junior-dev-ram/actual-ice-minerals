// app/api/admin/audit-logs/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const payload = verifyUserToken(token);

  if (!payload || payload.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const logs = db.getAuthLogs(100);
  return NextResponse.json({ success: true, logs });
}
