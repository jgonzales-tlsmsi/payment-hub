// apps/payment-hub/app/db/index.js
import { createMysqlPool } from "@starkapp/database";
import { env } from "../config/env.js";

const pool = createMysqlPool({
  host: env.PAYMENT_DB_HOST,
  user: env.PAYMENT_DB_USER,
  password: env.PAYMENT_DB_PASSWORD,
  database: env.PAYMENT_DB_NAME,
  port: env.PAYMENT_DB_PORT, 
  connectionLimit: 50,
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