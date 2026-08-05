// app/controllers/intents.controller.js
import * as intentRepository from '../repositories/intent.repository.js';
import { createTransaction, getTransactionById, updateTransactionStatus } from '../repositories/transaction.repository.js';
import { TRANSACTION_STATUS } from '../config/constants.js';
import { v4 as uuidv4 } from 'uuid';

export const generateQRIntent = async (req, res, next) => {
  try {
    // 1. In a real scenario, use Zod to validate req.body here
    const { merchantId, merchantWalletId, amount, merchantRef, operatorId } = req.body;
    
    // 2. Generate a secure UUID for the QR code
    const intentUuid = uuidv4();

    // 3. Persist as PENDING in database
    await intentRepository.createIntent({
      uuid: intentUuid,
      merchantId,
      merchantWalletId,
      amount,
      merchantRef,
      operatorId
    });

    // 4. Return the UUID to Unity so it can generate the QR code
    return res.status(201).json({ 
      success: true, 
      data: { intentUuid, status: 'PENDING', amount } 
    });
  } catch (error) {
    next(error); 
  }
};

export const scanQRIntent = async (req, res, next) => {
  try {
    const { uuid } = req.params;
    
    // 1. Customer scanned the QR, fetch the intent details
    const intent = await intentRepository.getIntentByUuid(uuid);

    if (!intent) {
      return res.status(404).json({ success: false, message: 'Invalid or expired QR code.' });
    }

    if (intent.status !== 'PENDING') {
      return res.status(400).json({ success: false, message: `Payment already ${intent.status.toLowerCase()}.` });
    }

    // 2. Return data so the customer's phone can display "Pay $50.00 to Merchant X"
    return res.status(200).json({ success: true, data: intent });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/intents
 * Called by the Merchant App to generate a new QR Payment Intent
 */
export async function createPaymentIntent(req, res) {
  try {
    const { amount, sourceApp, internalReferenceId, paymentChannel, provider } = req.body;

    // Basic validation
    if (!amount || !sourceApp) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create the transaction in the database using our updated repository
    const transaction = await createTransaction({
      sourceApp,
      internalReferenceId: internalReferenceId || `REQ-${Date.now()}`,
      amount,
      paymentChannel: paymentChannel || 'qr_code',
      provider: provider || 'internal_wallet'
    });

    // We return the UUID and a deep link structure for the QR code
    res.status(201).json({
      success: true,
      data: {
        intentId: transaction.id,
        status: transaction.status,
        qrString: `starkapp://pay?intent=${transaction.id}`
      }
    });
  } catch (error) {
    console.error('[Intent Controller] Error creating intent:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
}

/**
 * POST /api/intents/:id/pay
 * Called by the Customer App to execute the payment
 */
export async function executePayment(req, res) {
  try {
    const { id } = req.params;
    const { customerId } = req.body; // Identified via auth token in production

    // 1. Fetch the intent
    const transaction = await getTransactionById(id);

    if (!transaction) {
      return res.status(404).json({ error: 'Payment intent not found' });
    }

    // 2. Verify it is still pending
    if (transaction.status !== TRANSACTION_STATUS.PENDING) {
      return res.status(400).json({ 
        error: `Transaction cannot be paid. Current status: ${transaction.status}` 
      });
    }

    // 3. Process the wallet deduction 
    // (In a real app, you would wrap this in a database transaction to ensure atomicity)
    console.log(`[Wallet] Deducting ${transaction.amount} from customer ${customerId}`);
    // await internalWalletService.deductBalance(customerId, transaction.amount);
    
    // 4. Update the transaction status to COMPLETED
    const updatedTransaction = await updateTransactionStatus(
      id, 
      TRANSACTION_STATUS.COMPLETED,
      `INT_TX_${Date.now()}` // Mock provider TX ID
    );

    // 5. Fire WebSocket event to the Merchant App
    console.log(`[WebSocket] Emitting PAYMENT_SUCCESS to source app: ${transaction.source_app}`);
    // io.to(transaction.source_app).emit('payment_update', { id, status: 'COMPLETED' });

    res.status(200).json({
      success: true,
      message: 'Payment completed successfully',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('[Intent Controller] Error executing payment:', error);
    res.status(500).json({ error: 'Failed to execute payment' });
  }
}