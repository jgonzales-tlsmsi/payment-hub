// app/adapters/index.js
// Import all individual provider adapters
import * as sampleAdapter from './sample.adapter.js';

// A registry mapping the URL parameter to the correct adapter module
const adapters = {
  sample: sampleAdapter,
  // paymongo: paymongoAdapter,
  // maya: mayaAdapter,
};

/**
 * Retrieves the specific adapter for a given payment provider.
 * 
 * @param {string} providerName - The name of the provider (e.g., 'paymongo')
 * @returns {Object} The adapter containing verifySignature and parsePayload methods
 * @throws {Error} If the provider is not supported/registered
 */
export function getProviderAdapter(providerName) {
  // Normalize the string to prevent case-sensitivity issues
  const normalizedProvider = providerName?.toLowerCase();
  
  const adapter = adapters[normalizedProvider];

  if (!adapter) {
    throw new Error(`Unsupported or unregistered payment provider: ${providerName}`);
  }

  return adapter;
}