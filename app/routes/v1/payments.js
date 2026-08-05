// app/routes/v1/payments.js
import express from 'express';
import { processCheckout, getStatus } from '../../controllers/payments.controller.js';
import { generateQRIntent, scanQRIntent } from '../../controllers/intents.controller.js';

const router = express.Router();

// Existing Gateway Routes
router.post('/checkout', processCheckout);
router.get('/:id/status', getStatus);

// --- NEW: QR Payment Intent Routes ---

// Merchant creates a QR code
router.post('/intents', generateQRIntent); 

// Customer scans the QR code
router.get('/intents/:uuid', scanQRIntent); 

// Customer authorizes the payment (To be implemented next!)
// router.post('/intents/:uuid/pay', processIntentPayment);

export default router;