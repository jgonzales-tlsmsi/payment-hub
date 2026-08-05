// payment-hub/app.js
import 'dotenv/config'; // Pre-loads process.env BEFORE other imports execute
import express from 'express';
import pool from './app/database/index.js'; 
import paymentsRouter from './app/routes/v1/payments.js';
import webhooksRouter from './app/routes/v1/webhooks.js';
import intentsRouter from './app/routes/v1/intent.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Mount clean v1 routes (No redundant /api prefix)
app.use('/v1/payments', paymentsRouter);
app.use('/v1/webhooks', webhooksRouter);
app.use('/v1/intents', intentsRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'payment-hub' });
});

// Start server and verify DB connection
app.listen(PORT, async () => {
  console.log(`💳 Payment Hub server running on port ${PORT}`);

  try {
    const [rows] = await pool.query('SELECT NOW() AS currentTime, DATABASE() AS currentDb');
    console.log(`✅ DB Connection Successful via @starkapp/database!`);
    console.log(`   Connected to Database: "${rows[0].currentDb}"`);
    console.log(`   DB Server Time: ${rows[0].currentTime}`);
  } catch (err) {
    console.error('❌ Failed to connect to MySQL database:', err.message);
  }
});