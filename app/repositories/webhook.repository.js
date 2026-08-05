import pool from '../database/index.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Saves a new incoming webhook event.
 */
export async function createWebhookEvent({
  provider, 
  eventType, 
  rawPayload, 
  signatureHeader = null, 
  isVerified = false, 
  transactionId = null
}) {
  const id = uuidv4();
  const query = `
    INSERT INTO webhook_events (
      id, provider, event_type, raw_payload, signature_header, is_verified, transaction_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    const jsonPayload = typeof rawPayload === 'object' ? JSON.stringify(rawPayload) : rawPayload;
    
    await pool.query(query, [
      id, 
      provider, 
      eventType, 
      jsonPayload, 
      signatureHeader, 
      isVerified ? 1 : 0, 
      transactionId
    ]);
    
    return id;
  } catch (error) {
    console.error(`[Webhook Repo] Error creating event from ${provider}:`, error.message);
    throw error;
  }
}

/**
 * Fetches webhook by ID
 */
export async function getWebhookEventById(id) {
  const query = `
    SELECT id, provider, event_type, is_verified, transaction_id 
    FROM webhook_events 
    WHERE id = ? 
    LIMIT 1;
  `;
  
  try {
    const [rows] = await pool.query(query, [id]);
    return rows[0] || null;
  } catch (error) {
    console.error(`[Webhook Repo] Error fetching webhook ${id}:`, error.message);
    throw error;
  }
}