// apps/payment-hub/app/db/index.js
import { createMysqlPool } from "@starkapp/database";
import dotenv from "dotenv";
import path from "path";

// Load environment variables relative to workspace execution root
dotenv.config({ path: path.resolve(process.cwd(), "apps/payment-hub/.env") });

const pool = createMysqlPool({
  host: process.env.PAYMENT_DB_HOST,
  user: process.env.PAYMENT_DB_USER,
  password: process.env.PAYMENT_DB_PASSWORD,
  database: process.env.PAYMENT_DB_NAME,
  port: process.env.PAYMENT_DB_PORT || 3306,
  connectionLimit: 50,
});

pool.getConnection()
  .then(conn => {
    console.log(`🚀 Payment Hub connected to MySQL database: ${process.env.PAYMENT_DB_NAME}`);
    conn.release();
  })
  .catch(err => {
    console.error('❌ Payment Hub MySQL Connection Error:', err);
  });

export { pool };
export default pool;