// app/api/admin/finance/expenses/route.ts
import { NextResponse } from 'next/server';
import { db, UserRecord, ExpenseCategory } from '@/lib/server/db';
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

  const expenses = db.getExpenses();
  return NextResponse.json({
    success: true,
    expenses,
    totalExpenses: expenses.reduce((sum, e) => sum + e.amount, 0),
  });
}

export async function POST(request: Request) {
  const auth = checkStaffOrAdmin(request);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const { category, title, amount, expenseDate, notes, branchId } = await request.json();

    if (!title || !amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid title and positive amount are required.' },
        { status: 400 }
      );
    }

    const validCategories: ExpenseCategory[] = ['FUEL', 'UTILITIES', 'SUPPLIES', 'MAINTENANCE', 'SALARIES', 'OTHER'];
    const safeCategory: ExpenseCategory = validCategories.includes(category) ? category : 'OTHER';

    const recordedExpense = db.addExpense({
      branchId: branchId || 'takoradi_main',
      category: safeCategory,
      title: title.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      expenseDate: expenseDate || new Date().toISOString().slice(0, 10),
      recordedBy: auth.user?.name || 'Staff Member',
      notes: notes?.trim() || undefined,
    });

    db.logAuthEvent({
      userId: auth.user?.id || null,
      email: auth.user?.email || 'system',
      eventType: 'STAFF_CREATED', // Record audit trail
      ipAddress: 'internal',
      userAgent: 'Admin Dashboard',
      details: `Logged expense: ${recordedExpense.title} (GHS ${recordedExpense.amount.toFixed(2)}) under ${recordedExpense.category}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Expense recorded successfully',
      expense: recordedExpense,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
