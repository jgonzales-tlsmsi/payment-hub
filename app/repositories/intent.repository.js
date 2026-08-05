// app/repositories/intent.repository.js
import pool from '../database/index.js';

/**
 * Creates a pending payment intent (Called by the Merchant App)
 */
export async function createIntent({ 
  uuid, 
  merchantId, 
  merchantWalletId, 
  amount, 
  merchantRef, 
  operatorId 
}) {
  const query = `
    INSERT INTO payment_intents (
      settlement_uuid, 
      merchant_id, 
      merchant_wallet_id, 
      principal_amount, 
      merchant_ref, 
      status, 
      received_by,
      payment_provider
    ) VALUES (?, ?, ?, ?, ?, 'PENDING', ?, 'internal_wallet')
  `;

  try {
    const [result] = await pool.query(query, [
      uuid, merchantId, merchantWalletId, amount, merchantRef, operatorId
    ]);
    return result.insertId;
  } catch (error) {
    console.error('[Intent Repo] Error creating intent:', error.message);
    throw error;
  }
}

/**
 * Fetches intent details by UUID (Called by Customer App upon scanning QR)
 */
export async function getIntentByUuid(uuid) {
  const query = `
    SELECT 
      settlement_uuid, merchant_id, principal_amount, status, payment_provider 
    FROM payment_intents 
    WHERE settlement_uuid = ? 
    LIMIT 1
  `;

  try {
    const [rows] = await pool.query(query, [uuid]);
    return rows[0] || null;
  } catch (error) {
    console.error(`[Intent Repo] Error fetching intent ${uuid}:`, error.message);
    throw error;
  }
}