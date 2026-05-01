import { z } from "zod";

const envSchema = z.object({
  NULLCLAW_BASE_URL: z.string().url().default("http://127.0.0.1:3000"),
  NULLCLAW_BEARER_TOKEN: z.string().optional().default(""),
  CONSOLE_DATABASE_URL: z.string().default("file:./console.db"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  CSRF_SECRET: z.string().min(32, "CSRF_SECRET must be at least 32 characters"),
  SECRET_ENCRYPTION_KEY: z.string().optional().default(""),
  ALLOWED_ORIGINS: z.string().optional().default("http://localhost:3001"),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

export function getEnv(): Env {
  if (_env) return _env;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const errors = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${errors}`);
  }

  _env = result.data;
  return _env;
}
