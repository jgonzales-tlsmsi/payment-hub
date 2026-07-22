import express from 'express';
import pool from '../../database/index.js';

const router = express.Router();

// Helper: Secure HMAC verification stub (To be wired with provider secret keys)
const verifyWebhookSignature = (req, provider) => {
  const signature = req.headers['x-signature'] || req.headers['paymongo-signature'];
  if (!signature) {
    throw new Error('Missing webhook signature header');
  }
  // TODO: Run cryptographic verification against req.body raw buffer
  return true;
};

/**
 * POST /v1/webhooks/:provider
 * Dynamic route to handle incoming webhooks from any supported provider
 */
router.post('/:provider', async (req, res) => {
  const { provider } = req.params;
  const payload = req.body;

  console.log(`📩 Received raw webhook from [${provider.toUpperCase()}]`);

  try {
    // 1. Signature Verification
    // verifyWebhookSignature(req, provider);

    // 2. Extract Event Details (normalize standard event types)
    const eventType = payload.data?.attributes?.type || payload.event_type || 'UNKNOWN';

    // 3. Immediately log to database for auditing
    await pool.query(
      `INSERT INTO webhook_events (provider, event_type, payload, processed)
       VALUES (?, ?, ?, FALSE)`,
      [provider, eventType, JSON.stringify(payload)]
    );

    // 4. Return immediate 200 OK to the provider to satisfy fast timeout window
    res.status(200).json({ received: true, status: 'queued' });

    // 5. Asynchronously trigger status update or background job queue
    // (e.g., processWebhookAsync(provider, payload))

  } catch (error) {
    console.error(`❌ Webhook handling error [${provider}]:`, error.message);

    // Log failed webhook attempt to DB
    try {
      await pool.query(
        `INSERT INTO webhook_events (provider, event_type, payload, processed, error_message)
         VALUES (?, ?, ?, FALSE, ?)`,
        [provider, 'FAILED_VERIFICATION', JSON.stringify(payload), error.message]
      );
    } catch (dbErr) {
      console.error('❌ Failed to log error payload to DB:', dbErr.message);
    }

    // Return 400 so provider knows signature/payload was rejected
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;