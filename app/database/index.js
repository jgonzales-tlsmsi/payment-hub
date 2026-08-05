// app/database/index.js
import mysql from 'mysql2/promise';
import { env } from "../config/env.js";

const pool = mysql.createPool({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  port: env.DB_PORT, 
  waitForConnections: true,
  connectionLimit: 50,
  queueLimit: 0
});

pool.getConnection()
  .then(conn => {
    console.log(`🚀 Payment Hub connected to MySQL database: ${env.PAYMENT_DB_NAME}`);
    conn.release();
  })
  .catch(err => {
    console.error('❌ Payment Hub MySQL Connection Error:', err);
  });

export { pool };
export default pool;