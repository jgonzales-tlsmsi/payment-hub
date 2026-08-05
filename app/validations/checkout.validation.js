// Example of what is inside checkout.validation.js
import { z } from 'zod';

export const checkoutSchema = z.object({
  body: z.object({
    cartId: z.string().uuid(),
    paymentMethod: z.enum(['credit_card', 'paypal']),
    amount: z.number().positive(),
    shippingAddress: z.object({
      street: z.string().min(1),
      postalCode: z.string().length(5),
    }),
  }),
});