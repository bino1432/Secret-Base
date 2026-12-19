/** Tamanhos máximos aceitos pelo back-end (anotações @Size dos DTOs). Mantenha os dois lados iguais. */
export const LIMITS = {
  userName: 120,
  email: 180,
  role: 120,
  bio: 1000,
  passwordMin: 8,
  passwordMax: 72,
  projectName: 120,
  projectDesc: 1000,
  columnTitle: 80,
  cardTitle: 200,
  cardDesc: 2000,
  cardTag: 40,
} as const;

/** O BCrypt do back-end aceita no máximo 72 bytes; acentos e emojis ocupam mais de um byte. */
export const passwordTooLong = (password: string) => new TextEncoder().encode(password).length > LIMITS.passwordMax;
