import { mockStore } from '../../mock-store';

export class CustomerBotService {
  /**
   * Responds to customer in-app and WhatsApp inquiries
   */
  async handleCustomerMessage(userMessage: string, customerId?: string): Promise<{
    reply: string;
    suggestedActions?: Array<{ label: string; action: string; payload?: any }>;
  }> {
    const text = userMessage.toLowerCase();

    // 1. Pricing inquiry
    if (text.includes('price') || text.includes('cost') || text.includes('how much')) {
      return {
        reply: `Here are our current prices at **Actual Ice Mineral Company** (Kwesimintsim Highway):\n\n• **5-Gallon Dispenser Bottle Refill / Filling**: **GHS 5.00** per bottle (Free bottle swap)\n• **Sachet Water Bag (60 pcs)**: **GHS 6.00** per bag\n\n*Note: For new 5-gallon bottles without an empty bottle to exchange, a one-time refundable deposit of GHS 50.00 applies.*`,
        suggestedActions: [
          { label: 'Refill 5-Gal (GHS 5)', action: 'START_ORDER', payload: { productId: 'prod-1' } },
          { label: 'Sachet Water Bag (GHS 6)', action: 'START_ORDER', payload: { productId: 'prod-2' } },
        ],
      };
    }

    // 2. Order Tracking inquiry
    if (text.includes('track') || text.includes('where is my order') || text.includes('status')) {
      const customerOrders = mockStore.orders.filter((o) => !customerId || o.customerId === customerId);
      const latestOrder = customerOrders[0];

      if (!latestOrder) {
        return {
          reply: "You don't have any active orders right now. Would you like to place a new water delivery order?",
          suggestedActions: [{ label: 'Place New Order', action: 'ORDER_NEW' }],
        };
      }

      return {
        reply: `Your latest order **${latestOrder.orderNumber}** is currently **${latestOrder.status.replace(/_/g, ' ')}**.\n\n📍 Delivery to: ${latestOrder.address.addressLine1}\n🚚 Driver: ${latestOrder.driverName || 'Assigning soon'}\n💵 Total: GHS ${latestOrder.totalAmount.toFixed(2)} (${latestOrder.paymentStatus})`,
        suggestedActions: [
          { label: 'View Live Map', action: 'OPEN_TRACKING', payload: { orderId: latestOrder.id } },
          { label: 'Call Driver', action: 'CALL_DRIVER', payload: { phone: latestOrder.driverPhone } },
        ],
      };
    }

    // 3. Delivery times / coverage inquiry
    if (text.includes('area') || text.includes('zone') || text.includes('location') || text.includes('deliver to')) {
      return {
        reply: `We deliver all across **Takoradi and Kwesimintsim** (Kwesimintsim, Anaji, Effiakuma, Airport Ridge, Takoradi Market Circle, Beach Road, Chapel Hill, Harbour Area, and Sekondi).\n\n⏰ **Operating Hours**: Monday - Saturday from 7:00 AM to 7:00 PM.\n🚀 Express delivery time is 20–35 minutes from our Kwesimintsim plant!`,
        suggestedActions: [{ label: 'Order Now', action: 'ORDER_NEW' }],
      };
    }

    // 4. Guided Order Placement
    if (text.includes('order') || text.includes('buy') || text.includes('need water') || text.includes('dispenser')) {
      return {
        reply: "I can help you place an order right now! How many 5-Gallon dispenser bottles (or other packs) would you like delivered?",
        suggestedActions: [
          { label: '2 Bottles (5-Gal)', action: 'QUICK_ORDER', payload: { qty: 2, prod: 'prod-1' } },
          { label: '4 Bottles (5-Gal)', action: 'QUICK_ORDER', payload: { qty: 4, prod: 'prod-1' } },
          { label: 'View Full Catalog', action: 'OPEN_CATALOG' },
        ],
      };
    }

    // 5. Default conversational fallback
    return {
      reply: `Hello! I'm your **Actual Ice Minerals Assistant**. How can I help you today?\n\n• Check prices & products\n• Track your delivery\n• Place a quick water order\n• Ask about our coverage areas`,
      suggestedActions: [
        { label: 'View Prices', action: 'VIEW_PRICING' },
        { label: 'Order Water', action: 'ORDER_NEW' },
        { label: 'Track Order', action: 'TRACK_ORDER' },
      ],
    };
  }
}
