import * as z from "zod";

export const paymentSchema = z.object({
  checkoutId: z.string().uuid(),
  amount: z.number(),
  currency: z.string(),
  cart: z.array(
    z.object({
      quantity: z.number(),
      productId: z.number(),
      title: z.string(),
      price: z.number(),
      image: z.string(),
      variantId: z.number().optional().nullable(),
    }),
  ),
});