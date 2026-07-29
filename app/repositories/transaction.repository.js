import pool from '../database/index.js';

// 1. Creating the Transaction (Checkout Phase)

/**
 * Creates a new transaction record when a user initiates a checkout.
 * Defaults to 'pending' status.
 */
export async function createTransaction({ userId, amount, currency, provider, referenceId }) {
  const query = `
    INSERT INTO transactions (user_id, amount, currency, provider, reference_id, status, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, 'pending', NOW(), NOW())
    RETURNING id, reference_id, status;
  `;

  try {
    const result = await pool.query(query, [userId, amount, currency, provider, referenceId]);
    return result.rows[0];
  } catch (error) {
    console.error('[Transaction Repo] Error creating transaction:', error.message);
    throw error;
  }
}

// 2. Reading Data (Always respecting soft-deletes)

/**
 * Fetches a transaction using the provider's unique reference ID (e.g., PayMongo Payment Intent ID).
 * This is crucial for webhooks to find the exact transaction they need to update.
 */
export async function getTransactionByReference(referenceId) {
  const query = `
    SELECT id, user_id, amount, currency, status, provider 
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
 * Retrieves the transaction history for a specific user.
 */
export async function getUserTransactions(userId, limit = 20, offset = 0) {
  const query = `
    SELECT id, amount, currency, provider, status, created_at 
    FROM transactions 
    WHERE user_id = $1 AND deleted_at IS NULL
    ORDER BY created_at DESC
    LIMIT $2 OFFSET $3;
  `;

  try {
    const result = await pool.query(query, [userId, limit, offset]);
    return result.rows;
  } catch (error) {
    console.error(`[Transaction Repo] Error fetching history for user ${userId}:`, error.message);
    throw error;
  }
}

// 3. Updating State (Webhook Fulfillment)

/**
 * Updates the transaction status when the webhook confirms success or failure.
 */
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

// 4. Soft Deletion (Cancellations/Voiding)

/**
 * Soft deletes a transaction. The record remains in the database for auditing,
 * but will be hidden from application queries.
 */
export async function softDeleteTransaction(id) {
  const query = `
    UPDATE transactions 
    SET deleted_at = NOW(), updated_at = NOW()
    WHERE id = $1 AND deleted_at IS NULL
    RETURNING id;
  `;

  try {
    const result = await pool.query(query, [id]);
    return result.rowCount > 0; // Returns true if a row was successfully soft-deleted
  } catch (error) {
    console.error(`[Transaction Repo] Error soft deleting transaction ${id}:`, error.message);
    throw error;
  }
}