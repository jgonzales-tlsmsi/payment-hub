import pool from '../db/index.js';
import { TRANSACTION_STATUS, USER_TYPES } from '../config/constants.js';

/**
 * Creates a new transaction record during checkout.
 */
export async function createTransaction({ 
  userId, 
  userType = USER_TYPES.USER, 
  amount, 
  currency, 
  provider, 
  referenceId 
}) {
  const query = `
    INSERT INTO transactions (user_id, user_type, amount, currency, provider, reference_id, status, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
    RETURNING id, reference_id, user_id, user_type, amount, currency, status, created_at;
  `;

  try {
    const result = await pool.query(query, [
      userId, 
      userType, 
      amount, 
      currency, 
      provider, 
      referenceId, 
      TRANSACTION_STATUS.PENDING
    ]);
    return result.rows[0];
  } catch (error) {
    console.error('[Transaction Repo] Error creating transaction:', error.message);
    throw error;
  }
}

/**
 * Fetches transaction by provider reference ID (used by webhooks).
 */
export async function getTransactionByReference(referenceId) {
  const query = `
    SELECT id, user_id, user_type, amount, currency, status, provider 
    FROM transactions 
    WHERE reference_id = $1 AND deleted_at IS NULL
    LIMIT 1;
  `;

  try {
    const result = await pool.query(query, [referenceId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error(`[Transaction Repo] Error fetching reference ${referenceId}:`, error.message);
    throw error;
  }
}

/**
 * Fetches transaction by ID.
 */
export async function getTransactionById(id) {
  const query = `
    SELECT id, user_id, user_type, amount, currency, status, provider, reference_id, created_at 
    FROM transactions 
    WHERE id = $1 AND deleted_at IS NULL
    LIMIT 1;
  `;

  try {
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  } catch (error) {
    console.error(`[Transaction Repo] Error fetching transaction ID ${id}:`, error.message);
    throw error;
  }
}

export async function updateTransactionStatus(id, status) {
  const query = `
    UPDATE transactions 
    SET status = $1, updated_at = NOW()
    WHERE id = $2 AND deleted_at IS NULL
    RETURNING id, status, user_id;
  `;

  try {
    const result = await pool.query(query, [status, id]);
    return result.rows[0] || null;
  } catch (error) {
    console.error(`[Transaction Repo] Error updating status for ID ${id}:`, error.message);
    throw error;
  }
}