// app/config/env.js
import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

// Load environment variables early
dotenv.config({ path: path.resolve(process.cwd(), "apps/payment-hub/.env") });

// Define the schema for your environment variables
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("3000"),
  
  // Database Configuration
  PAYMENT_DB_HOST: z.string().min(1, "Database host is required"),
  PAYMENT_DB_USER: z.string().min(1, "Database user is required"),
  PAYMENT_DB_PASSWORD: z.string().min(1, "Database password is required"),
  PAYMENT_DB_NAME: z.string().min(1, "Database name is required"),
  PAYMENT_DB_PORT: z.string().transform(Number).default("3306"),
  
  // Future Payment Gateway Keys (Example)
  // STRIPE_SECRET_KEY: z.string().min(1, "Stripe key is required"),
});

// Parse and validate the environment variables
const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Invalid environment variables:");
  console.error(_env.error.format());
  process.exit(1); // Stop the application from starting
}

// Export the validated variables
export const env = _env.data;