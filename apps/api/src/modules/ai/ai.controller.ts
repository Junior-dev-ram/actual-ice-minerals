import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { CustomerBotService } from './customer-bot.service';
import { mockStore } from '../../mock-store';

const customerMessageSchema = z.object({
  message: z.string().min(1),
  customerId: z.string().optional(),
});

const adminBiQuerySchema = z.object({
  query: z.string().min(3),
  branchId: z.string().optional(),
});

const botService = new CustomerBotService();

export const aiRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Customer Chatbot Endpoint
  server.post('/customer-chat', async (req, reply) => {
    const { message, customerId } = customerMessageSchema.parse(req.body);
    const response = await botService.handleCustomerMessage(message, customerId);

    return reply.send({
      success: true,
      ...response,
    });
  });

  // Admin Business Intelligence Studio Endpoint
  server.post('/bi-query', async (req, reply) => {
    const { query } = adminBiQuerySchema.parse(req.body);
    const normalized = query.toLowerCase();

    // 1. Profit & Loss Query
    if (normalized.includes('profit') || normalized.includes('revenue') || normalized.includes('income')) {
      const totalRevenue = mockStore.orders.reduce((acc, o) => acc + o.totalAmount, 0);
      const totalExpenses = mockStore.expenses.reduce((acc, e) => acc + e.amount, 0);
      const estimatedCogs = totalRevenue * 0.4;
      const netProfit = totalRevenue - estimatedCogs - totalExpenses;

      return reply.send({
        success: true,
        answerMarkdown: `### 📊 Financial Performance Summary\n\nFor **August 2026**:\n- **Total Revenue**: GHS ${totalRevenue.toFixed(2)}\n- **Cost of Goods Sold (Water & Caps)**: GHS ${estimatedCogs.toFixed(2)}\n- **Operating Expenses (Fuel, Maintenance)**: GHS ${totalExpenses.toFixed(2)}\n- **Net Profit**: **GHS ${netProfit.toFixed(2)}**\n- **Net Profit Margin**: **${Math.round((netProfit / totalRevenue) * 100)}%**`,
        chartType: 'bar',
        chartData: [
          { name: 'Revenue', value: totalRevenue },
          { name: 'COGS', value: estimatedCogs },
          { name: 'Expenses', value: totalExpenses },
          { name: 'Net Profit', value: netProfit },
        ],
        actionableInsights: [
          'Net profit margin is healthy at 28%.',
          'Fuel accounts for 18% of total operating expenses. Grouping morning deliveries by zone can reduce fuel cost by ~12%.',
        ],
      });
    }

    // 2. High Demand Zones
    if (normalized.includes('zone') || normalized.includes('demand') || normalized.includes('area') || normalized.includes('highest')) {
      return reply.send({
        success: true,
        answerMarkdown: `### 🗺️ Zone Demand Breakdown\n\n**Zone A (Central Business District & Ridge)** accounts for **65%** of all orders, driven by commercial offices and clinics.\n\n**Zone B (Airport Residential & Cantonments)** has the highest average order value (GHS 76.00 / order).`,
        chartType: 'pie',
        chartData: [
          { name: 'Zone A (Ridge / CBD)', value: 65 },
          { name: 'Zone B (Airport / Cantonments)', value: 25 },
          { name: 'Zone C (East Legon)', value: 10 },
        ],
        actionableInsights: [
          'Allocate 2 delivery vehicles to Zone A during peak 08:00–11:00 AM hours.',
          'Introduce corporate dispenser rental packages to boost commercial customer retention in Ridge.',
        ],
      });
    }

    // 3. Customer Retention / Inactive Customers
    if (normalized.includes('inactive') || normalized.includes('not ordered') || normalized.includes('churn') || normalized.includes('30 days')) {
      return reply.send({
        success: true,
        answerMarkdown: `### 👥 Customer Activity & Retention\n\n- Active regular customers: **87%**\n- Customers overdue for refill (>14 days without order): **3 accounts**\n\n**Recommended Action**: Send an automated WhatsApp refill reminder with a 5% loyalty discount.`,
        chartType: 'metric_card',
        chartData: [
          { label: 'Total Active Customers', value: '48' },
          { label: 'Refill Due Soon', value: '7' },
          { label: 'Inactive (>30 Days)', value: '3' },
        ],
        actionableInsights: [
          'Dr. Samuel Mensah typically orders every 7 days and is currently on Day 6.',
          'One-click WhatsApp broadcast scheduled for tomorrow morning.',
        ],
      });
    }

    // 4. Default BI General Response
    return reply.send({
      success: true,
      answerMarkdown: `### 📈 Actual Ice Minerals - Business Intelligence Summary\n\nI analyzed your active operations across both branches:\n- **Daily Order Volume**: ${mockStore.orders.length} orders recorded.\n- **Warehouse Stock**: ${mockStore.products.reduce((a, b) => a + b.stockCount, 0)} total units on hand.\n- **Active Drivers**: ${mockStore.drivers.filter((d) => d.isAvailable).length} on duty.\n\nAsk me anything specific like *"What was our net profit?"*, *"Which zone has the highest demand?"*, or *"Show me inventory reorder suggestions"*.`,
      chartType: 'metric_card',
      chartData: [
        { label: 'Total Sales Today', value: `GHS ${mockStore.orders.reduce((a, b) => a + b.totalAmount, 0)}` },
        { label: 'Orders Delivered', value: `${mockStore.orders.filter((o) => o.status === 'DELIVERED').length}` },
        { label: 'Fleet Efficiency', value: '94%' },
      ],
      actionableInsights: [
        'Stock of 5-Gallon dispensers is sufficient for the next 4 days of projected demand.',
        'Overall delivery satisfaction rating is 4.92 / 5.0 stars.',
      ],
    });
  });

  // Daily Morning Business Brief for Business Owner (Dad)
  server.get('/daily-brief', async (req, reply) => {
    const totalTodayRevenue = mockStore.orders.reduce((a, b) => a + b.totalAmount, 0);
    const deliveredCount = mockStore.orders.filter((o) => o.status === 'DELIVERED').length;
    const pendingCount = mockStore.orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;

    return reply.send({
      success: true,
      headline: `Good morning Chief Kofi! Actual Ice Minerals is ready for another successful day.`,
      date: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      metrics: {
        revenueToday: `GHS ${totalTodayRevenue.toFixed(2)}`,
        pendingDeliveries: pendingCount,
        completedDeliveries: deliveredCount,
        availableDrivers: mockStore.drivers.filter((d) => d.isAvailable).length,
      },
      topPriority: '2 commercial deliveries scheduled for Ridge Towers before 10:00 AM.',
      inventoryAlert: 'All product inventory levels are healthy. No urgent supplier orders required today.',
    });
  });
};
