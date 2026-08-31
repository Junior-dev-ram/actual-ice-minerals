// app/api/admin/inventory/route.ts
import { NextResponse } from 'next/server';
import { db, UserRecord } from '@/lib/server/db';
import { verifyUserToken } from '@/lib/server/auth';

function checkStaffOrAdmin(request: Request): { isAuthorized: boolean; user?: UserRecord; error?: string } {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { isAuthorized: false, error: 'Unauthorized: missing bearer token' };
  }

  const token = authHeader.substring(7);
  const payload = verifyUserToken(token);

  if (!payload || (payload.role !== 'admin' && payload.role !== 'staff')) {
    return { isAuthorized: false, error: 'Forbidden: Staff or Admin privilege required' };
  }

  const user = db.findUserById(payload.userId);
  return { isAuthorized: true, user };
}

export async function GET(request: Request) {
  const auth = checkStaffOrAdmin(request);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  const inventory = db.getInventory();
  const lowStockCount = inventory.filter((i) => i.stockFull <= i.reorderThreshold).length;

  return NextResponse.json({
    success: true,
    inventory,
    metrics: {
      totalItems: inventory.length,
      totalUnitsOnHand: inventory.reduce((sum, i) => sum + i.stockFull, 0),
      totalStockValue: inventory.reduce((sum, i) => sum + i.stockFull * i.unitCost, 0),
      lowStockAlertCount: lowStockCount,
    },
  });
}

export async function POST(request: Request) {
  const auth = checkStaffOrAdmin(request);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const { action, productId, quantity, reason, notes } = await request.json();

    if (!productId || !quantity || Number(quantity) <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid productId and positive quantity are required.' },
        { status: 400 }
      );
    }

    const qty = Math.floor(Number(quantity));

    if (action === 'restock') {
      const updated = db.restockInventory(productId, qty, notes);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Product not found in inventory' }, { status: 404 });
      }

      db.logAuthEvent({
        userId: auth.user?.id || null,
        email: auth.user?.email || 'system',
        eventType: 'STAFF_CREATED',
        ipAddress: 'internal',
        userAgent: 'Admin Inventory',
        details: `Restocked ${qty} units of ${updated.name} (Current Stock: ${updated.stockFull})`,
      });

      return NextResponse.json({
        success: true,
        message: `Successfully restocked ${qty} units of ${updated.name}`,
        item: updated,
      });
    } else if (action === 'adjust_damage') {
      const updated = db.adjustDamage(productId, qty, reason);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Product not found in inventory' }, { status: 404 });
      }

      db.logAuthEvent({
        userId: auth.user?.id || null,
        email: auth.user?.email || 'system',
        eventType: 'STAFF_CREATED',
        ipAddress: 'internal',
        userAgent: 'Admin Inventory',
        details: `Recorded ${qty} damaged units for ${updated.name} (Reason: ${reason || 'Damaged in transit'})`,
      });

      return NextResponse.json({
        success: true,
        message: `Recorded ${qty} damaged units for ${updated.name}`,
        item: updated,
      });
    } else {
      return NextResponse.json({ success: false, error: 'Invalid action. Use "restock" or "adjust_damage"' }, { status: 400 });
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Internal error' }, { status: 500 });
  }
}
