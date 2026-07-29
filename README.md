# 💸 Payment Hub Microservice

A standalone microservice responsible for processing multi-provider checkouts, maintaining transaction states, and handling asynchronous webhook events in a secure, idempotent manner. 

Extracted from the main monorepo, this service is designed to be highly modular, scalable, and independently deployable.

## 🏗 Architecture & Tech Stack

This service strictly follows a **Controller-Repository-Adapter** pattern to ensure clean separation of concerns:

*   **Controllers (`/controllers`):** Handle HTTP requests, payload extraction, and response formatting (Express.js).
*   **Repositories (`/repositories`):** Isolate all PostgreSQL database operations, queries, idempotency checks, and state persistence.
*   **Adapters (`/adapters`):** Manage external communication with third-party payment gateways (e.g., PayMongo, Stripe).
*   **Validations (`/validations`):** Standardize data schemas using **Zod** (`.validation.js` files) to distinguish them from database schemas.

**Tech Stack Highlights:**
*   **Environment:** Node.js using ES Modules (`import`/`export`). *Note: CommonJS (`require`) is not supported.*
*   **Database:** PostgreSQL (using parameterized queries `$1`, `$2`, `RETURNING`, and `ON CONFLICT` for idempotency).
*   **Configuration:** Centralized via a Zod-validated `env.js` and a `constants.js` file to prevent magic strings.

---

## 📂 Project Structure

```text
payment-hub/
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── app/
    ├── adapters/         # External provider integrations (Stripe, PayMongo, etc.)
    ├── config/           # Centralized constants and Zod-validated env.js
    ├── controllers/      # Route logic and request handling
    ├── database/         # PostgreSQL connection pool setup
    ├── repositories/     # Raw SQL queries and database interactions
    ├── routes/           # Express router definitions (e.g., /v1/...)
    └── validations/      # Zod validation schemas (*.validation.js)