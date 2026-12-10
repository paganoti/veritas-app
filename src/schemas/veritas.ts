import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um endereço de e-mail válido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
});

export const registerSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Informe seu nome de exibição (mínimo 2 caracteres).")
      .max(60, "O nome de exibição deve ter no máximo 60 caracteres."),
    email: z.string().trim().email("Informe um endereço de e-mail válido."),
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres.")
      .max(128, "Senha muito longa."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

export const recoverySchema = z.object({
  email: z.string().trim().email("Informe um endereço de e-mail válido."),
});

export const preferencesSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  avatarCode: z.string().regex(/^AVT-\d{2,9}$/),
  themeMode: z.enum(["light", "dark", "auto"]),
  liturgicalAdaptation: z.boolean(),
  fontScale: z.enum(["small", "normal", "large", "xlarge"]),
  reducedMotion: z.boolean(),
  timezone: z.string().min(3).max(64),
  storeReadingHistory: z.boolean(),
});

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  type: z
    .enum([
      "all",
      "curiosity",
      "study",
      "prayer",
      "saint",
      "document",
      "subject",
      "catechism",
      "apologetics",
      "study_path",
    ])
    .default("all"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(40).default(12),
});

export const customStudyPathSchema = z.object({
  title: z.string().trim().min(3, "Dê um título à sua trilha.").max(100),
  description: z.string().trim().max(300).optional().default(""),
  level: z.enum(["Iniciante", "Intermediário", "Avançado"]),
  steps: z
    .array(
      z.object({
        id: z.string(),
        title: z.string().trim().min(2).max(140),
        kind: z.enum(["subject", "document", "catechism", "custom"]),
        refCode: z.string().optional(),
        completed: z.boolean().default(false),
      })
    )
    .min(1, "Adicione ao menos uma etapa."),
});

export const avatarFileSchema = z.object({
  size: z.number().max(2 * 1024 * 1024, "A imagem deve ter no máximo 2 MB."),
  type: z.enum(["image/png", "image/jpeg", "image/webp"], {
    message: "Envie apenas arquivos PNG, JPEG ou WebP.",
  }),
});
