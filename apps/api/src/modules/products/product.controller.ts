// src/modules/products/product.controller.ts
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { mockStore } from '../../mock-store';

/**
 * Product routes expose the catalog of water products.
 *
 * GET /products            -> returns all available products
 * GET /products/:id        -> returns a single product by its id
 */
export const productRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // List all products
  server.get('/', async (req, reply) => {
    return reply.send({ success: true, products: mockStore.products });
  });

  // Get a product by id
  server.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const product = mockStore.products.find((p) => p.id === id);
    if (!product) {
      return reply.status(404).send({ success: false, error: 'Product not found' });
    }
    return reply.send({ success: true, product });
  });
};
