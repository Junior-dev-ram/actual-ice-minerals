// app/api/admin/finance/pnl/route.ts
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

  const orders = db.getOrders().filter((o) => o.status !== 'cancelled');
  const expenses = db.getExpenses();

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalSubtotal = orders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
  
  // Cost of Goods Sold (Water filtration, mineral salts, sachet films, bottles) approx 38%
  const costOfGoodsSold = totalSubtotal * 0.38;
  const grossProfit = totalRevenue - costOfGoodsSold;
  const totalOperatingExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - totalOperatingExpenses;
  const profitMarginPct = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // Breakdown by expense category
  const expenseByCategory: Record<string, number> = {};
  expenses.forEach((e) => {
    expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount;
  });

  const expenseBreakdown = Object.entries(expenseByCategory).map(([category, total]) => ({
    category,
    total: Math.round(total * 100) / 100,
    pct: totalOperatingExpenses > 0 ? Math.round((total / totalOperatingExpenses) * 100) : 0,
  }));

  return NextResponse.json({
    success: true,
    currency: 'GHS',
    period: 'Current Operational Period (August 2026)',
    summary: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      costOfGoodsSold: Math.round(costOfGoodsSold * 100) / 100,
      grossProfit: Math.round(grossProfit * 100) / 100,
      operatingExpenses: Math.round(totalOperatingExpenses * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      profitMarginPct,
      totalOrders: orders.length,
      averageOrderValue: orders.length > 0 ? Math.round((totalRevenue / orders.length) * 100) / 100 : 0,
    },
    expenseBreakdown,
  });
}
