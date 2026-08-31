import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { CustomerBotService } from '../ai/customer-bot.service';

const botService = new CustomerBotService();

export const webhookRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // WhatsApp Inbound Webhook (Twilio / Africa's Talking)
  server.post('/whatsapp', async (req, reply) => {
    const body = req.body as any;
    const incomingText = body.Body || body.message || body.text || '';
    const fromPhone = body.From || body.from || '';

    server.log.info(`[WHATSAPP WEBHOOK] Incoming message from ${fromPhone}: "${incomingText}"`);

    const botResponse = await botService.handleCustomerMessage(incomingText);

    // Reply formatted for Twilio TwiML / WhatsApp Webhook
    return reply.type('text/xml').send(`
      <Response>
        <Message>${botResponse.reply.replace(/[*#]/g, '')}</Message>
      </Response>
    `);
  });

  // Payment Webhook (Paystack / Flutterwave / Stripe)
  server.post('/payments', async (req, reply) => {
    const body = req.body as any;
    const event = body.event || body.type;

    server.log.info(`[PAYMENT WEBHOOK] Received event: ${event}`);

    // Automatically confirm order payment in production
    return reply.send({ received: true });
  });
};
