import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string, uuid: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature, uuid);

    const stripe = await getUncachableStripeClient();
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      await sync.getWebhookSecret(uuid)
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      if (session.metadata?.bookingId && session.payment_status === 'paid') {
        await storage.updateBookingPayment(session.metadata.bookingId, {
          paymentStatus: 'paid',
        });
        console.log(`Booking ${session.metadata.bookingId} marked as paid via webhook`);
      }
    } else if (event.type === 'checkout.session.expired') {
      const session = event.data.object as any;
      if (session.metadata?.bookingId) {
        await storage.updateBookingPayment(session.metadata.bookingId, {
          paymentStatus: 'expired',
        });
        console.log(`Booking ${session.metadata.bookingId} marked as expired via webhook`);
      }
    } else if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as any;
      if (paymentIntent.metadata?.bookingId) {
        await storage.updateBookingPayment(paymentIntent.metadata.bookingId, {
          paymentStatus: 'failed',
        });
        console.log(`Booking ${paymentIntent.metadata.bookingId} marked as failed via webhook`);
      }
    }
  }
}
