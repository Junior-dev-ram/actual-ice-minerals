import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { mockStore } from '../../mock-store';

const restockSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  notes: z.string().optional(),
});

const adjustSchema = z.object({
  productId: z.string(),
  damageQuantity: z.number().int().nonnegative(),
  reason: z.string().optional(),
});

export const inventoryRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // List Products & Stock
  server.get('/products', async (req, reply) => {
    return reply.send({
      success: true,
      products: mockStore.products,
    });
  });

  // Inventory Summary
  server.get('/summary', async (req, reply) => {
    const totalFullBottles = mockStore.products.reduce((acc, p) => acc + p.stockCount, 0);
    const totalEmptyBottlesHeldByCustomers = mockStore.customers.reduce((acc, c) => acc + c.emptyBottlesHeld, 0);
    const lowStockItems = mockStore.products.filter((p) => p.stockCount < 50);

    return reply.send({
      success: true,
      metrics: {
        totalFullBottles,
        totalEmptyBottlesHeldByCustomers,
        lowStockAlertCount: lowStockItems.length,
        warehouseCapacityPct: 78,
      },
      lowStockItems,
      inventory: mockStore.products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        bottleSize: p.bottleSize,
        stockCount: p.stockCount,
        reorderThreshold: 50,
        status: p.stockCount < 50 ? 'LOW_STOCK' : 'HEALTHY',
      })),
    });
  });

  // Restock Products
  server.post('/restock', async (req, reply) => {
    const { productId, quantity } = restockSchema.parse(req.body);
    const product = mockStore.products.find((p) => p.id === productId);

    if (!product) {
      return reply.status(404).send({ success: false, error: 'Product not found' });
    }

    product.stockCount += quantity;

    return reply.send({
      success: true,
      message: `Successfully restocked ${quantity} units of ${product.name}`,
      product,
    });
  });

  // Record Damage
  server.post('/adjust-damage', async (req, reply) => {
    const { productId, damageQuantity } = adjustSchema.parse(req.body);
    const product = mockStore.products.find((p) => p.id === productId);

    if (!product) {
      return reply.status(404).send({ success: false, error: 'Product not found' });
    }

    product.stockCount = Math.max(0, product.stockCount - damageQuantity);

    return reply.send({
      success: true,
      message: `Recorded ${damageQuantity} damaged units for ${product.name}`,
      product,
    });
  });
};
