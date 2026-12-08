import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, 'Username é obrigatório'),
  password: z.string().min(1, 'Password é obrigatório'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  username: z.string().min(1, 'Username é obrigatório'),
  password: z.string().min(6, 'Password deve ter no mínimo 6 caracteres'),
  role: z.enum(['Partner', 'Admin']).optional(),
  megaSigla: z.string().min(1, 'MegaSigla é obrigatória'),
  quinaSigla: z.string().min(1, 'QuinaSigla é obrigatória'),
  mega15Sigla: z.string().min(1, 'Mega15Sigla é obrigatória'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

