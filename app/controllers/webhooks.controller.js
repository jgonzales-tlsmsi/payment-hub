// app/controllers/webhooks.controller.js
import * as webhookRepository from "../repositories/webhook.repository.js";
// import transactionRepository from "../repositories/transaction.repository.js";

// Helper: Secure HMAC verification stub (To be wired with provider secret keys)
const verifyWebhookSignature = (req, provider) => {
  const signature = req.headers['x-signature'] || req.headers['paymongo-signature'] || req.headers['stripe-signature'];
  if (!signature) {
    throw new Error('Missing webhook signature header');
  }
  // TODO: Run cryptographic verification against req.body raw buffer
  return true;
};

// Helper: Extract unique event ID based on provider payload structure
const extractProviderEventId = (provider, payload) => {
  switch (provider.toLowerCase()) {
    case 'paymongo':
      return payload.data?.id;
    case 'stripe':
      return payload.id;
    default:
      return payload.id || payload.data?.id || null;
  }
};

/**
 * Controller to handle incoming webhooks from any provider
 */
export const handleIncomingWebhook = async (req, res) => {
  const { provider } = req.params;
  const payload = req.body;

  console.log(`📩 Received raw webhook from [${provider.toUpperCase()}]`);

  try {
    // 1. Signature Verification
    // verifyWebhookSignature(req, provider);

    // 2. Extract unique provider event ID for idempotency check
    const providerEventId = extractProviderEventId(provider, payload);

    if (!providerEventId) {
      return res.status(400).json({ success: false, error: 'Unable to extract provider_event_id' });
    }

    // 3. Save to DB using Repository (handles ON CONFLICT idempotency automatically)
    const eventId = await webhookRepository.createEvent(provider, providerEventId, payload);

    if (!eventId) {
      console.log(`⚠️ Duplicate webhook received for [${provider}] Event ID: ${providerEventId}. Skipping.`);
      return res.status(200).json({ received: true, status: 'duplicate_ignored' });
    }

    // 4. Return immediate 200 OK to satisfy fast timeout window
    res.status(200).json({ received: true, status: 'queued', eventId });

    // 5. Asynchronously process transaction updates (Non-blocking)
    processWebhookAsync(eventId, provider, payload).catch((err) => {
      console.error(`❌ Background processing error for event ${eventId}:`, err.message);
    });

  } catch (error) {
    console.error(`❌ Webhook handling error [${provider}]:`, error.message);
    // Return 400 so provider knows signature or request payload was rejected
    return res.status(400).json({ success: false, error: error.message });
  }
};

/**
 * Async processing pipeline run after 200 OK response
 */
async function processWebhookAsync(eventId, provider, payload) {
  try {
    // TODO: Parse event status and update transaction status in DB
    // e.g., await transactionRepository.updateStatus(...)

    // Update webhook event state to processed
    await webhookRepository.updateStatus(eventId, 'processed');
    console.log(`✅ Successfully processed webhook event ID: ${eventId}`);
  } catch (err) {
    // Record failure status in DB
    await webhookRepository.updateStatus(eventId, 'failed', err.message);
    throw err;
  }
}