// app/repositories/intent.repository.js
import pool from '../database/index.js';

/**
 * Creates a pending payment intent (Called by the Merchant App)
 */
export async function createIntent({ 
  uuid, 
  merchantId, 
  merchantWalletId, // Note: Not in transactions schema, keeping for API signature
  amount, 
  merchantRef, 
  operatorId        // Note: Not in transactions schema, keeping for API signature
}) {
  // Mapped to use the 'transactions' table and its available columns
  const query = `
    INSERT INTO transactions (
      id, 
      source_app, 
      internal_reference_id, 
      amount, 
      currency,
      status, 
      provider
    ) VALUES (?, ?, ?, ?, 'PHP', 'PENDING', 'internal_wallet')
  `;

  try {
    // Map merchantId -> source_app, merchantRef -> internal_reference_id
    const [result] = await pool.query(query, [
      uuid, 
      merchantId, 
      merchantRef, 
      amount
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
  // Uses aliases (AS) to return the exact property names your controller expects 
  // while querying the correct columns from the transactions table
  const query = `
    SELECT 
      id AS settlement_uuid, 
      source_app AS merchant_id, 
      amount AS principal_amount, 
      status, 
      provider AS payment_provider 
    FROM transactions 
    WHERE id = ? 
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