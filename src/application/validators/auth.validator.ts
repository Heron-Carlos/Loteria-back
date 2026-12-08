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
  // Optional for API compatibility; Mega15 always uses megaSigla
  mega15Sigla: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

