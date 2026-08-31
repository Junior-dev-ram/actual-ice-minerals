import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { mockStore } from '../../mock-store';

const locationUpdateSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  speed: z.number().optional(),
  bearing: z.number().optional(),
});

export const trackingRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // List Drivers & Locations
  server.get('/drivers', async (req, reply) => {
    return reply.send({
      success: true,
      drivers: mockStore.drivers.map((d) => {
        const activeOrder = d.activeOrderId ? mockStore.orders.find((o) => o.id === d.activeOrderId) : null;
        return {
          id: d.id,
          name: d.name,
          phone: d.phone,
          vehicleType: d.vehicleType,
          vehiclePlate: d.vehiclePlate,
          isAvailable: d.isAvailable,
          rating: d.rating,
          completedOrders: d.completedOrders,
          currentLocation: {
            lat: d.currentLat,
            lng: d.currentLng,
          },
          activeOrder: activeOrder
            ? {
                id: activeOrder.id,
                orderNumber: activeOrder.orderNumber,
                customerName: activeOrder.customerName,
                address: activeOrder.address.addressLine1,
                status: activeOrder.status,
              }
            : null,
        };
      }),
    });
  });

  // Ingest GPS coordinates from Driver Mobile
  server.post('/drivers/:id/location', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { latitude, longitude } = locationUpdateSchema.parse(req.body);

    const driver = mockStore.drivers.find((d) => d.id === id);
    if (!driver) return reply.status(404).send({ success: false, error: 'Driver not found' });

    driver.currentLat = latitude;
    driver.currentLng = longitude;

    // In production, publish to Redis PubSub and notify WebSockets
    return reply.send({
      success: true,
      message: 'Location updated',
      timestamp: new Date().toISOString(),
    });
  });

  // Toggle Driver Shift Availability
  server.post('/drivers/:id/toggle-availability', async (req, reply) => {
    const { id } = req.params as { id: string };
    const driver = mockStore.drivers.find((d) => d.id === id);
    if (!driver) return reply.status(404).send({ success: false, error: 'Driver not found' });

    driver.isAvailable = !driver.isAvailable;

    return reply.send({
      success: true,
      message: `Driver status changed to ${driver.isAvailable ? 'AVAILABLE (ON DUTY)' : 'OFF DUTY'}`,
      isAvailable: driver.isAvailable,
    });
  });
};
