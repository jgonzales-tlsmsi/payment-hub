// payment-hub/app.js
import 'dotenv/config'; // <-- Pre-loads process.env BEFORE other imports execute!
import express from 'express';
import pool from './app/database/index.js'; 

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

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