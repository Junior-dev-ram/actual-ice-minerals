import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { mockStore, MockExpense } from '../../mock-store';

const createExpenseSchema = z.object({
  branchId: z.string().default('b-1'),
  category: z.enum(['FUEL', 'MAINTENANCE', 'SALARIES', 'SUPPLIES', 'UTILITIES']),
  title: z.string().min(3),
  amount: z.number().positive(),
  date: z.string().optional(),
});

export const financeRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // P&L Statement & Executive Numbers
  server.get('/pnl', async (req, reply) => {
    const totalRevenue = mockStore.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((acc, o) => acc + o.totalAmount, 0);

    // Approximate COGS as 40% of subtotal
    const totalSubtotal = mockStore.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((acc, o) => acc + o.subtotal, 0);
    const estimatedCogs = totalSubtotal * 0.4;
    const grossProfit = totalRevenue - estimatedCogs;

    const totalOperatingExpenses = mockStore.expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - totalOperatingExpenses;
    const profitMarginPct = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

    return reply.send({
      success: true,
      period: 'August 2026 (Month-to-Date)',
      currency: 'GHS',
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        costOfGoodsSold: Math.round(estimatedCogs * 100) / 100,
        grossProfit: Math.round(grossProfit * 100) / 100,
        operatingExpenses: Math.round(totalOperatingExpenses * 100) / 100,
        netProfit: Math.round(netProfit * 100) / 100,
        profitMarginPct,
      },
      expenseBreakdown: [
        { category: 'SUPPLIES', total: 850.0 },
        { category: 'UTILITIES', total: 620.0 },
        { category: 'FUEL', total: 350.0 },
        { category: 'MAINTENANCE', total: 180.0 },
      ],
      recentOrdersCount: mockStore.orders.length,
      averageOrderValue: mockStore.orders.length > 0 ? Math.round((totalRevenue / mockStore.orders.length) * 100) / 100 : 0,
    });
  });

  // List Expenses
  server.get('/expenses', async (req, reply) => {
    return reply.send({
      success: true,
      expenses: mockStore.expenses,
    });
  });

  // Log an Expense
  server.post('/expenses', async (req, reply) => {
    const dto = createExpenseSchema.parse(req.body);

    const newExpense: MockExpense = {
      id: `exp-${Date.now()}`,
      branchId: dto.branchId,
      category: dto.category,
      title: dto.title,
      amount: dto.amount,
      date: dto.date || new Date().toISOString().slice(0, 10),
    };

    mockStore.expenses.unshift(newExpense);

    return reply.status(201).send({
      success: true,
      message: 'Expense recorded successfully',
      expense: newExpense,
    });
  });
};
