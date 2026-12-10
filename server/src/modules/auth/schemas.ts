import { z } from 'zod';

const email = z.string().trim().email().max(320).transform((value) => value.toLowerCase());
const phone = z.string().trim().regex(/^\+?[0-9 ()-]{7,24}$/);
const password = z.string().min(12).max(128);

export const registerSchema = z.object({ name: z.string().trim().min(1).max(120), email, phone, password, passwordConfirmation: z.string() })
  .refine((value) => value.password === value.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Passwords do not match' });
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ token: z.string().min(32).max(200), password });
export const profileSchema = z.object({ name: z.string().trim().min(1).max(120), phone: phone.optional() });
export const addressSchema = z.object({
  fullName: z.string().trim().min(1).max(120), phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,24}$/),
  addressLine1: z.string().trim().min(1).max(200), addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100), state: z.string().trim().min(1).max(100), postalCode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,16}$/),
  countryCode: z.string().length(2).optional(), isDefault: z.boolean().default(false),
}).strict();
export const addressPatchSchema = addressSchema.partial().strict().refine((value) => Object.keys(value).length > 0, 'At least one address field is required');
export const cartItemSchema = z.object({ productSlug: z.string().trim().min(1).max(200), size: z.number().int().min(1).max(100), quantity: z.number().int().min(1).max(100) }).strict();
export const cartItemKeySchema = z.object({ productSlug: z.string().trim().min(1).max(200), size: z.number().int().min(1).max(100) }).strict();
export const wishlistItemSchema = z.object({ productSlug: z.string().trim().min(1).max(200) }).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
