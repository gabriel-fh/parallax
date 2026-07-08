/**
 * Esquemas Zod dos formulários de conta (react-hook-form + zodResolver).
 * Mensagens em pt-BR, exibidas campo a campo pelos FormTextInput.
 */
import { z } from 'zod';

/** Senha forte: mín. 8 caracteres, 1 maiúscula, 1 número, 1 especial. */
export const strongPasswordSchema = z
  .string()
  .min(8, 'Mínimo de 8 caracteres')
  .regex(/[A-Z]/, 'Inclua pelo menos 1 letra maiúscula')
  .regex(/[0-9]/, 'Inclua pelo menos 1 número')
  .regex(/[^A-Za-z0-9]/, 'Inclua pelo menos 1 caractere especial');

export const signInSchema = z.object({
  email: z.email('E-mail inválido'),
  password: z.string().min(1, 'Informe sua senha'),
});

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Informe seu nome'),
    email: z.email('E-mail inválido'),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não coincidem',
  });

export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export const usernameSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_REGEX, '3–20 caracteres: letras minúsculas, números e _'),
});

/** Formulário "adicionar senha" (contas criadas via Google). */
export const addPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não coincidem',
  });

/** Formulário "Editar perfil" (Configurações). */
export const editProfileSchema = z.object({
  display_name: z.string().trim().min(1, 'Informe seu nome'),
  username: usernameSchema.shape.username,
  email: z.email('E-mail inválido'),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type UsernameValues = z.infer<typeof usernameSchema>;
export type AddPasswordValues = z.infer<typeof addPasswordSchema>;
export type EditProfileValues = z.infer<typeof editProfileSchema>;
