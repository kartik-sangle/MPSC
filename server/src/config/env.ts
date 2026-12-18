import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function parseGeminiApiKeys(): string[] {
  const combined = [
    ...(process.env.GEMINI_API_KEYS || '').split(','),
    process.env.GEMINI_API_KEY || '',
  ]
    .map((k) => k.trim())
    .filter(Boolean);

  return Array.from(new Set(combined));
}

function parseClientOrigins(): string[] {
  const raw = [
    ...(process.env.CLIENT_URLS || '').split(','),
    process.env.CLIENT_URL || 'http://localhost:5173',
  ]
    .map((u) => u.trim())
    .filter(Boolean);

  const origins: string[] = [];
  for (const item of raw) {
    try {
      origins.push(new URL(item).origin);
    } catch {
      origins.push(item.replace(/\/+$/, ''));
    }
  }
  return Array.from(new Set(origins));
}

const geminiApiKeys = parseGeminiApiKeys();
const clientOrigins = parseClientOrigins();

export const env = {
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET || 'mpsc_prep_dev_secret_change_in_production_2026',
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: clientOrigins[0] || 'http://localhost:5173',
  clientOrigins,
  geminiApiKey: geminiApiKeys[0] || '',
  geminiApiKeys,
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
  geminiFallbackModel: (process.env.GEMINI_FALLBACK_MODEL || 'gemini-4-hydrogen').trim(),
  anthropicApiKey: (process.env.ANTHROPIC_API_KEY || '').trim(),
  anthropicModel: (process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-latest').trim(),
  openaiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  openaiModel: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
  sqliteDbPath: (process.env.SQLITE_DB_PATH || '').trim(),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  allowDevOtp: (process.env.ALLOW_DEV_OTP || '').toLowerCase() === 'true',
  isDev: (process.env.NODE_ENV || 'development') !== 'production',
};
