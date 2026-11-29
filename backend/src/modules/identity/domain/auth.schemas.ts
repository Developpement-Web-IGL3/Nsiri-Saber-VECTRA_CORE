import { z } from 'zod';

const normalizedEmail = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
const username = z
  .string()
  .trim()
  .min(3)
  .max(40)
  .regex(/^[A-Za-z0-9._-]+$/)
  .transform((value) => value.toLowerCase());

export const loginSchema = z
  .object({
    identifier: z
      .string()
      .trim()
      .min(3)
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(1).max(200),
  })
  .strict();

export const registerSchema = z
  .object({
    nomComplet: z.string().trim().min(2).max(100),
    username,
    email: normalizedEmail,
    password: z.string().min(10).max(200),
    role: z.enum(['PDG', 'CHEF_EQUIPE', 'EMPLOYE']),
    companyId: z.coerce.number().int().positive(),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
