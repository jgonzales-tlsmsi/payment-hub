import express from 'express';
import { processCheckout, getStatus } from '../../controllers/payments.controller.js';

const router = express.Router();

// POST /v1/payments/checkout
router.post('/checkout', processCheckout);

// GET /v1/payments/:id/status
router.get('/:id/status', getStatus);

export default router;