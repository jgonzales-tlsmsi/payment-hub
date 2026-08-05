// app/config/constants.js
export const USER_TYPES = {
  USER: 'user',
  AGENT: 'agent',
  ADMIN: 'admin'
};

export const TRANSACTION_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED'
};

// app/config/constants.js
export const PAYMENT_PROVIDERS = {
  PAYMONGO: 'paymongo',
  STRIPE: 'stripe',
  INTERNAL_WALLET: 'internal_wallet' // Added for QR ecosystem
};

export const INTENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};