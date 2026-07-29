import pool from '../database/index.js';

// 1. Creation (Receiving the Webhook)

/**
 * Saves a new incoming webhook event.
 * Uses ON CONFLICT to safely handle race conditions where the provider 
 * sends the exact same webhook twice in the same millisecond.
 */
export async function createEvent(provider, providerEventId, payload) {
  const query = `
    INSERT INTO webhook_events (provider, provider_event_id, payload, status, retry_count, created_at, updated_at)
    VALUES ($1, $2, $3, 'pending', 0, NOW(), NOW())
    ON CONFLICT (provider, provider_event_id) DO NOTHING
    RETURNING id;
  `;

  try {
    const result = await pool.query(query, [provider, providerEventId, payload]);
    // If result.rows[0] is undefined, it means the ON CONFLICT triggered (it's a duplicate)
    return result.rows[0]?.id || null;
  } catch (error) {
    console.error(`[Webhook Repo] Error creating event from ${provider}:`, error.message);
    throw error;
  }
}

// 2. Idempotency (Checking Duplicates)

/**
 * Fetches an event by its unique provider ID.
 * Use this to check if an event exists and what its current status is 
 * ('pending', 'processed', or 'failed').
 */
export async function getEventByProviderId(provider, providerEventId) {
  const query = `
    SELECT id, status, retry_count 
    FROM webhook_events 
    WHERE provider = $1 AND provider_event_id = $2 
    LIMIT 1;
  `;
  
  try {
    const result = await pool.query(query, [provider, providerEventId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error(`[Webhook Repo] Error fetching event ${providerEventId}:`, error.message);
    throw error;
  }
}

// 3. State Management (Updating Status)

/**
 * Updates the event to 'processed' (success) or 'failed' (error).
 */
export async function updateStatus(id, status, errorMessage = null) {
  const query = `
    UPDATE webhook_events 
    SET status = $1, error_message = $2, updated_at = NOW()
    WHERE id = $3;
  `;
  
  try {
    await pool.query(query, [status, errorMessage, id]);
  } catch (error) {
    console.error(`[Webhook Repo] Error updating status for ID ${id}:`, error.message);
    throw error;
  }
}

/**
 * Increments the retry counter when a background worker tries to process 
 * a failed webhook again.
 */
export async function incrementRetryCount(id) {
  const query = `
    UPDATE webhook_events 
    SET retry_count = retry_count + 1, updated_at = NOW()
    WHERE id = $1
    RETURNING retry_count;
  `;

  try {
    const result = await pool.query(query, [id]);
    return result.rows[0]?.retry_count;
  } catch (error) {
    console.error(`[Webhook Repo] Error incrementing retry for ID ${id}:`, error.message);
    throw error;
  }
}

// 4. Background Processing (Workers/Crons)

/**
 * Fetches webhooks that failed or are stuck pending, so a background job 
 * can attempt to re-process them. Limits retries to prevent infinite loops.
 */
export async function getPendingEvents(limit = 10, maxRetries = 3) {
  const query = `
    SELECT id, provider, provider_event_id, payload, retry_count 
    FROM webhook_events 
    WHERE status IN ('pending', 'failed') 
      AND retry_count < $1
    ORDER BY created_at ASC
    LIMIT $2;
  `;
  
  try {
    const result = await pool.query(query, [maxRetries, limit]);
    return result.rows;
  } catch (error) {
    console.error(`[Webhook Repo] Error fetching pending events:`, error.message);
    throw error;
  }
}

// 5. Housekeeping (Database Health)

/**
 * Deletes successfully processed webhooks older than a certain number of days.
 * Webhook payloads are heavy JSON objects; you don't want to store them forever.
 */
export async function cleanupOldEvents(daysToKeep = 30) {
  const query = `
    DELETE FROM webhook_events 
    WHERE status = 'processed' 
      AND updated_at < NOW() - INTERVAL '$1 days';
  `;
  
  try {
    const result = await pool.query(query, [daysToKeep]);
    return result.rowCount; // Returns the number of rows deleted
  } catch (error) {
    console.error(`[Webhook Repo] Error cleaning up old events:`, error.message);
    throw error;
  }
}