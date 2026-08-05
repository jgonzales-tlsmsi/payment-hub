// app/routes/v1/webhooks.js
import express from 'express';
import { handleIncomingWebhook } from '../../controllers/webhooks.controller.js';

const router = express.Router();

/**
 * POST /v1/webhooks/:provider
 * Dynamic route to handle incoming webhooks from any supported provider
 */
router.post('/:provider', handleIncomingWebhook);

export default router;