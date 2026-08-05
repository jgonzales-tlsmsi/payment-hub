import express from 'express';
import { processCheckout, getStatus } from '../../controllers/payments.controller.js';
import { 
  createPaymentIntent, 
  scanQRIntent, 
  executePayment 
} from '../../controllers/intents.controller.js';

const router = express.Router();

// ==========================================
// Standard Gateway Routes
// ==========================================
router.post('/checkout', processCheckout);
router.get('/:id/status', getStatus); // Status check for standard checkouts

// ==========================================
// QR Payment Intent Routes
// ==========================================
router.post('/intents', createPaymentIntent);        // Create QR
router.get('/intents/:id', scanQRIntent);            // Scan QR details
router.get('/intents/:id/status', getStatus);        // Intent Status Check
router.post('/intents/:id/pay', executePayment);     // Execute Payment

export default router;