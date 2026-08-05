import pool from '../database/index.js';
import crypto from 'crypto';
import { TRANSACTION_STATUS } from '../config/constants.js';

/**
 * Creates a new transaction record (e.g., when a QR code is generated)
 */
export async function createTransaction({ 
  sourceApp, 
  internalReferenceId, 
  amount, // Ensure this is passed as an integer (e.g., cents)
  currency = 'PHP', 
  paymentChannel, 
  provider, 
  idempotencyKey = null 
}) {
  // Uses Node's native crypto to generate a UUID and prepends 'pi_' for the intent pattern
  const id = `pi_${crypto.randomUUID().replace(/-/g, '')}`;
  
  const query = `
    INSERT INTO transactions (
      id, source_app, internal_reference_id, amount, currency, 
      payment_channel, provider, status, idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    await pool.query(query, [
      id, 
      sourceApp, 
      internalReferenceId, 
      amount, 
      currency, 
      paymentChannel, 
      provider, 
      TRANSACTION_STATUS.PENDING, 
      idempotencyKey
    ]);

    return {
      id,
      source_app: sourceApp,
      internal_reference_id: internalReferenceId,
      amount,
      currency,
      payment_channel: paymentChannel,
      provider,
      status: TRANSACTION_STATUS.PENDING
    };
  } catch (error) {
    console.error('[Transaction Repo] Error creating transaction:', error.message);
    throw error;
  }
}

/**
 * Fetches transaction by ID
 */
export async function getTransactionById(id) {
  const query = `
    SELECT id, source_app, internal_reference_id, amount, currency, 
           payment_channel, provider, provider_tx_id, status 
    FROM transactions 
    WHERE id = ? 
    LIMIT 1;
  `;

  try {
    const [rows] = await pool.query(query, [id]);
    return rows[0] || null;
  } catch (error) {
    console.error(`[Transaction Repo] Error fetching transaction ID ${id}:`, error.message);
    throw error;
  }
}

/**
 * Updates transaction status and provider reference (e.g., upon successful payment)
 */
export async function updateTransactionStatus(id, status, providerTxId = null) {
  const query = `
    UPDATE transactions 
    SET status = ?, provider_tx_id = COALESCE(?, provider_tx_id)
    WHERE id = ?
  `;

  try {
    await pool.query(query, [status, providerTxId, id]);
    return await getTransactionById(id); // Return updated state
  } catch (error) {
    console.error(`[Transaction Repo] Error updating status for ID ${id}:`, error.message);
    throw error;
  }
}