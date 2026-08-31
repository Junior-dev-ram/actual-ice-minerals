import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

import { authRoutes } from './modules/auth/auth.controller';
import { orderRoutes } from './modules/orders/order.controller';
import { inventoryRoutes } from './modules/inventory/inventory.controller';
import { trackingRoutes } from './modules/tracking/tracking.controller';
import { financeRoutes } from './modules/finance/finance.controller';
import { aiRoutes } from './modules/ai/ai.controller';
import { webhookRoutes } from './modules/webhooks/webhook.controller';
import { productRoutes } from './modules/products/product.controller';

const server: FastifyInstance = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
  disableRequestLogging: false,
});

async function bootstrap() {
  try {
    // 1. Security & CORS Plugins
    await server.register(cors, {
      origin: '*', // Allow all origins for dev / mobile / web admin
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      credentials: true,
    });

    await server.register(helmet, {
      contentSecurityPolicy: false, // Allows flexible dashboard embedding
    });

    await server.register(rateLimit, {
      max: 300,
      timeWindow: '1 minute',
    });

    // 2. Health & Diagnostic Check
    server.get('/health', async () => ({
      status: 'healthy',
      platform: 'Actual Ice Minerals Production API',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    }));

    server.get('/', async () => ({
      message: 'Welcome to Actual Ice Minerals Enterprise API',
      documentation: '/api/v1/health',
    }));

    // 3. Register Domain Modules
    await server.register(authRoutes, { prefix: '/api/v1/auth' });
    await server.register(orderRoutes, { prefix: '/api/v1/orders' });
    await server.register(inventoryRoutes, { prefix: '/api/v1/inventory' });
    await server.register(trackingRoutes, { prefix: '/api/v1/tracking' });
    await server.register(financeRoutes, { prefix: '/api/v1/finance' });
    await server.register(aiRoutes, { prefix: '/api/v1/ai' });
    await server.register(webhookRoutes, { prefix: '/api/v1/webhooks' });

    // 4. Start Server
    const port = Number(process.env.PORT) || 4000;
    const host = process.env.HOST || '0.0.0.0';

    await server.listen({ port, host });
    console.log(`\n💧 Actual Ice Minerals API Server running at http://${host}:${port}`);
    console.log(`📡 Ready to receive mobile app orders, driver telemetries, and admin BI queries.\n`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

bootstrap();
