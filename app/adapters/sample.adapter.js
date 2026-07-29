// app/adapters/sample.adapter.js

export function verifySignature(req) {
  // PayMongo specific HMAC verification using req.rawBody and headers
}

export function parsePayload(payload) {
  // PayMongo specific JSON parsing
  // Always return a standardized object, e.g.:
  // return { type: 'PAYMENT_SUCCESS', referenceId: '...', amount: 500 }
}