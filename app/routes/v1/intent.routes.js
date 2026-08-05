import express from 'express';
import { createPaymentIntent, executePayment } from '../controllers/intent.controller.js';

const router = express.Router();

router.post('/', createPaymentIntent);
router.post('/:id/pay', executePayment);

export default router;