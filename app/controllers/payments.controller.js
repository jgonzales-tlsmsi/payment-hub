// app/controllers/payments.controller.js
import { checkoutSchema } from '../validations/checkout.validation.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
// import { createCheckoutSession } from '../adapters/index.js'; // Provider adapter call

export const processCheckout = async (req, res, next) => {
  try {
    // 1. Validate payload via Zod
    const validatedData = checkoutSchema.parse(req.body);

    // 2. Interact with external provider via Adapter (e.g., PayMongo / Stripe)
    // const providerResponse = await createCheckoutSession(validatedData);
    const providerResponse = { id: 'ref_dummy_12345' }; // Stub for now

    // 3. Persist state in database
    const transaction = await transactionRepository.createTransaction({
      userId: validatedData.userId,
      userType: validatedData.userType, // Supports user, agent, admin
      amount: validatedData.amount,
      currency: validatedData.currency,
      provider: validatedData.provider,
      referenceId: providerResponse.id,
    });

    // 4. Respond with created transaction details
    return res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    // Passed directly to global error middleware (handles Zod validation errors)
    next(error); 
  }
};

export const getStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const transaction = await transactionRepository.getTransactionById(id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    return res.status(200).json({ success: true, data: { status: transaction.status } });
  } catch (error) {
    next(error);
  }
};