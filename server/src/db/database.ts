import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { SUPABASE_RPC_SCHEMA_SQL } from './supabaseRpcSchema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

export function isPostgresUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return lower.startsWith('postgres://') || lower.startsWith('postgresql://');
}

export function normalizePhoneForDb(input: string): string | null {
  if (typeof input !== 'string') return null;
  let digits = input.replace(/\D/g, '');
  digits = digits.replace(/^0+/, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(digits.length - 10);
  }
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }
  return `+91${digits}`;
}

export function parseJsonCol<T>(val: unknown, fallback?: T): T {
  if (val === null || val === undefined) {
    if (fallback !== undefined) return fallback;
    throw new Error('Unexpected null JSON column.');
  }
  if (typeof val === 'string') {
    return JSON.parse(val) as T;
  }
  return val as T;
}

export function toIsoString(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

/**
 * Converts SQLite-style `?` positional parameters to PostgreSQL `$1, $2, ...`
 * while skipping `?` characters inside single-quoted string literals.
 */
export function convertPlaceholdersToPg(sql: string): string {
  let out = '';
  let index = 1;
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += sql[i + 1];
        i += 1;
      } else {
        inSingleQuote = !inSingleQuote;
      }
      continue;
    }
    if (ch === '?' && !inSingleQuote) {
      out += `$${index}`;
      index += 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function validatePostgresUrl(url: string): void {
  if (!isPostgresUrl(url)) {
    throw new Error(
      '[DB] Invalid DATABASE_URL: expected a valid PostgreSQL connection string (postgresql:// or postgres://).'
    );
  }
  try {
    const parsed = new URL(url);
    if (!parsed.hostname) {
      throw new Error('Missing database hostname.');
    }
  } catch (err) {
    throw new Error(
      `[DB] Malformed DATABASE_URL: ${err instanceof Error ? err.message : 'invalid URI'}`
    );
  }
}

function resolveSqlitePath(): string {
  if (env.databaseUrl.startsWith('file:')) {
    const rawFile = env.databaseUrl.slice(5);
    return path.isAbsolute(rawFile) ? rawFile : path.resolve(serverRoot, rawFile);
  }
  if (env.sqliteDbPath) {
    return path.isAbsolute(env.sqliteDbPath)
      ? env.sqliteDbPath
      : path.resolve(serverRoot, env.sqliteDbPath);
  }
  return path.resolve(serverRoot, './data/mpsc.db');
}

const rawDbUrl = env.databaseUrl;
export const usePostgres = Boolean(rawDbUrl && !rawDbUrl.startsWith('file:'));

let sqliteDb: DatabaseSync | null = null;
let pgPool: Pool | null = null;

if (usePostgres) {
  validatePostgresUrl(rawDbUrl);
  pgPool = new Pool({
    connectionString: rawDbUrl,
    ssl: { rejectUnauthorized: false },
    max: 6,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 15000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  });
  pgPool.on('error', (err) => {
    console.warn('[DB] Idle Postgres client reset (handled safely):', err.message);
  });
} else {
  const dbPath = resolveSqlitePath();
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  sqliteDb = new DatabaseSync(dbPath);
}

async function queryPgWithRetry<T extends Record<string, unknown>>(
  sql: string,
  params: unknown[]
) {
  const pgSql = convertPlaceholdersToPg(sql);
  try {
    return await pgPool!.query<T>(pgSql, params);
  } catch (err) {
    const code = (err as { code?: string })?.code;
    const msg = err instanceof Error ? err.message : '';
    const isTransient =
      code === 'ECONNRESET' ||
      code === 'EPIPE' ||
      code === '57P01' ||
      msg.includes('ECONNRESET') ||
      msg.includes('Connection terminated unexpectedly');
    if (!isTransient) throw err;
    return await pgPool!.query<T>(pgSql, params);
  }
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (pgPool) {
    const result = await queryPgWithRetry(sql, params);
    return result.rows as T[];
  }
  return sqliteDb!.prepare(sql).all(...(params as SQLInputValue[])) as T[];
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  if (pgPool) {
    const result = await queryPgWithRetry(sql, params);
    return (result.rows[0] as T | undefined) ?? undefined;
  }
  return (sqliteDb!.prepare(sql).get(...(params as SQLInputValue[])) as T | undefined) ?? undefined;
}

export async function dbRun(
  sql: string,
  params: unknown[] = []
): Promise<{ changes: number }> {
  if (pgPool) {
    const result = await queryPgWithRetry(sql, params);
    return { changes: result.rowCount ?? 0 };
  }
  const info = sqliteDb!.prepare(sql).run(...(params as SQLInputValue[]));
  return { changes: Number(info.changes ?? 0) };
}

export async function dbInsertReturningId(
  sqlWithReturningId: string,
  params: unknown[] = []
): Promise<number> {
  const row = await dbGet<{ id: number | string }>(sqlWithReturningId, params);
  if (!row || row.id === undefined || row.id === null) {
    throw new Error('Insert RETURNING id failed to return a row id.');
  }
  return Number(row.id);
}

async function initSqliteSchema(): Promise<void> {
  sqliteDb!.exec('PRAGMA journal_mode = WAL;');
  sqliteDb!.exec('PRAGMA foreign_keys = ON;');

  sqliteDb!.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_otps_phone_purpose ON otps(phone, purpose, used);

    CREATE TABLE IF NOT EXISTS track_progress (
      user_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      unlocked_up_to INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, track_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mains_hub_unlocks (
      user_id INTEGER NOT NULL,
      hub_id TEXT NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TEXT,
      PRIMARY KEY (user_id, hub_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS track_length_progress (
      user_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked_up_to INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, track_id, question_count),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mains_hub_length_unlocks (
      user_id INTEGER NOT NULL,
      hub_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TEXT,
      PRIMARY KEY (user_id, hub_id, question_count),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      language TEXT NOT NULL DEFAULT 'mr',
      test_type TEXT NOT NULL DEFAULT 'full',
      subject TEXT NOT NULL DEFAULT '',
      topics_json TEXT NOT NULL DEFAULT '[]',
      difficulty TEXT NOT NULL DEFAULT 'mixed',
      difficulty_tier INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      source TEXT NOT NULL,
      questions_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_mock_tests_lookup
      ON mock_tests(user_id, track_id, test_number, question_count);

    CREATE TABLE IF NOT EXISTS test_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      mock_test_id TEXT NOT NULL,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      test_type TEXT NOT NULL DEFAULT 'full',
      subject TEXT NOT NULL DEFAULT '',
      topics_json TEXT NOT NULL DEFAULT '[]',
      language TEXT NOT NULL DEFAULT 'mr',
      difficulty TEXT NOT NULL DEFAULT 'mixed',
      answers_json TEXT NOT NULL,
      total_correct INTEGER NOT NULL,
      total_incorrect INTEGER NOT NULL,
      total_unattempted INTEGER NOT NULL,
      positive_marks REAL NOT NULL,
      negative_marks REAL NOT NULL,
      final_score REAL NOT NULL,
      max_score REAL NOT NULL,
      score_percentage REAL NOT NULL,
      accuracy_percentage REAL NOT NULL,
      passed INTEGER NOT NULL,
      unlocked_next_test INTEGER,
      subject_breakdown_json TEXT NOT NULL,
      per_question_results_json TEXT NOT NULL DEFAULT '[]',
      time_taken_seconds INTEGER NOT NULL,
      submitted_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (mock_test_id) REFERENCES mock_tests(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_user_track
      ON test_attempts(user_id, track_id, test_number);

    CREATE TABLE IF NOT EXISTS user_seen_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      question_id TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      normalized_stem TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT '',
      seen_at TEXT NOT NULL,
      UNIQUE(user_id, content_hash),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_seen_user_subject
      ON user_seen_questions(user_id, subject);

    CREATE TABLE IF NOT EXISTS pyq_analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      title TEXT NOT NULL,
      source_type TEXT NOT NULL,
      analysis_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mains_evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      paper TEXT NOT NULL,
      question_text TEXT NOT NULL,
      answer_text TEXT NOT NULL,
      max_marks INTEGER NOT NULL,
      language TEXT NOT NULL,
      evaluation_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_trick_cache (
      cache_key TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      trick_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_custom_tricks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      trick_id TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      trick_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, trick_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS question_bank (
      id TEXT PRIMARY KEY,
      track_id TEXT NOT NULL DEFAULT 'general',
      subject TEXT NOT NULL,
      sub_subject TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'medium',
      question_type TEXT NOT NULL DEFAULT 'direct_factual',
      question_en TEXT NOT NULL,
      question_mr TEXT NOT NULL,
      options_en_json TEXT NOT NULL,
      options_mr_json TEXT NOT NULL,
      correct_option_index INTEGER NOT NULL,
      explanation_en TEXT NOT NULL,
      explanation_mr TEXT NOT NULL,
      source TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'mr',
      source_file TEXT NOT NULL DEFAULT 'MPSC Syllabus',
      source_page TEXT NOT NULL DEFAULT 'Blueprint',
      verification_status TEXT NOT NULL DEFAULT 'verified_syllabus',
      math_verified_by_code INTEGER NOT NULL DEFAULT 0,
      reference_material_id INTEGER,
      verified_by_second_ai INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_question_bank_filter
      ON question_bank(is_active, subject, difficulty, topic);

    CREATE TABLE IF NOT EXISTS reference_materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS question_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      question_id TEXT NOT NULL,
      mock_test_id TEXT,
      attempt_id INTEGER,
      track_id TEXT,
      subject TEXT,
      topic TEXT,
      question_snapshot_json TEXT NOT NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      reviewed_by_user_id INTEGER,
      created_at TEXT NOT NULL,
      reviewed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_trick_bookmarks (
      user_id INTEGER NOT NULL,
      trick_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, trick_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS custom_tricks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      title_mr TEXT NOT NULL,
      title_en TEXT NOT NULL,
      trick_mr TEXT NOT NULL,
      trick_en TEXT NOT NULL,
      example_mr TEXT NOT NULL,
      example_en TEXT NOT NULL,
      mpsc_pattern_mr TEXT NOT NULL,
      mpsc_pattern_en TEXT NOT NULL,
      trap_alert_mr TEXT NOT NULL,
      trap_alert_en TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT ''
    );
  `);
}

async function initPostgresSchema(): Promise<void> {
  // Verify live PostgreSQL connection immediately so invalid URLs throw clearly
  await pgPool!.query('SELECT 1');

  await pgPool!.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      phone TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS otps (
      id SERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      purpose TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at BIGINT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at BIGINT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_otps_phone_purpose ON otps(phone, purpose, used);

    CREATE TABLE IF NOT EXISTS track_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      unlocked_up_to INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, track_id)
    );

    CREATE TABLE IF NOT EXISTS mains_hub_unlocks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hub_id TEXT NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TIMESTAMP,
      PRIMARY KEY (user_id, hub_id)
    );

    CREATE TABLE IF NOT EXISTS track_length_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked_up_to INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, track_id, question_count)
    );

    CREATE TABLE IF NOT EXISTS mains_hub_length_unlocks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hub_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TIMESTAMP,
      PRIMARY KEY (user_id, hub_id, question_count)
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      language TEXT NOT NULL DEFAULT 'mr',
      test_type TEXT NOT NULL DEFAULT 'full',
      subject TEXT NOT NULL DEFAULT '',
      topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      difficulty TEXT NOT NULL DEFAULT 'mixed',
      difficulty_tier INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      source TEXT NOT NULL,
      questions_json JSONB NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT '';
    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS test_type TEXT NOT NULL DEFAULT 'full';
    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT '';
    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS topics_json JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS difficulty TEXT NOT NULL DEFAULT 'mixed';

    CREATE INDEX IF NOT EXISTS idx_mock_tests_lookup
      ON mock_tests(user_id, track_id, test_number, question_count);
    CREATE INDEX IF NOT EXISTS idx_mock_tests_lookup_lang
      ON mock_tests(user_id, track_id, test_number, question_count, language);

    CREATE TABLE IF NOT EXISTS test_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mock_test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      test_type TEXT NOT NULL DEFAULT 'full',
      subject TEXT NOT NULL DEFAULT '',
      topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      language TEXT NOT NULL DEFAULT 'mr',
      difficulty TEXT NOT NULL DEFAULT 'mixed',
      answers_json JSONB NOT NULL,
      total_correct INTEGER NOT NULL,
      total_incorrect INTEGER NOT NULL,
      total_unattempted INTEGER NOT NULL,
      positive_marks DOUBLE PRECISION NOT NULL,
      negative_marks DOUBLE PRECISION NOT NULL,
      final_score DOUBLE PRECISION NOT NULL,
      max_score DOUBLE PRECISION NOT NULL,
      score_percentage DOUBLE PRECISION NOT NULL,
      accuracy_percentage DOUBLE PRECISION NOT NULL,
      passed INTEGER NOT NULL,
      unlocked_next_test INTEGER,
      subject_breakdown_json JSONB NOT NULL,
      per_question_results_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      time_taken_seconds INTEGER NOT NULL,
      submitted_at TIMESTAMP NOT NULL DEFAULT NOW(),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS test_type TEXT NOT NULL DEFAULT 'full';
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT '';
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS topics_json JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'mr';
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS difficulty TEXT NOT NULL DEFAULT 'mixed';
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS per_question_results_json JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW();

    CREATE INDEX IF NOT EXISTS idx_attempts_user_track
      ON test_attempts(user_id, track_id, test_number);

    CREATE TABLE IF NOT EXISTS user_seen_questions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      normalized_stem TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT '',
      seen_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, content_hash)
    );

    CREATE INDEX IF NOT EXISTS idx_seen_user_subject
      ON user_seen_questions(user_id, subject);

    CREATE TABLE IF NOT EXISTS pyq_analyses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      title TEXT NOT NULL,
      source_type TEXT NOT NULL,
      analysis_json JSONB NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS mains_evaluations (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      paper TEXT NOT NULL,
      question_text TEXT NOT NULL,
      answer_text TEXT NOT NULL,
      max_marks INTEGER NOT NULL,
      language TEXT NOT NULL,
      evaluation_json JSONB NOT NULL,
      source TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ai_trick_cache (
      cache_key TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      trick_json JSONB NOT NULL,
      source TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_custom_tricks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trick_id TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      trick_json JSONB NOT NULL,
      source TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, trick_id)
    );

    CREATE TABLE IF NOT EXISTS user_trick_bookmarks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trick_id TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, trick_id)
    );

    CREATE TABLE IF NOT EXISTS custom_tricks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      title_mr TEXT NOT NULL,
      title_en TEXT NOT NULL,
      trick_mr TEXT NOT NULL,
      trick_en TEXT NOT NULL,
      example_mr TEXT NOT NULL,
      example_en TEXT NOT NULL,
      mpsc_pattern_mr TEXT NOT NULL,
      mpsc_pattern_en TEXT NOT NULL,
      trap_alert_mr TEXT NOT NULL,
      trap_alert_en TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS question_bank (
      id TEXT PRIMARY KEY,
      track_id TEXT NOT NULL DEFAULT 'general',
      subject TEXT NOT NULL,
      sub_subject TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'medium',
      question_type TEXT NOT NULL DEFAULT 'direct_factual',
      question_en TEXT NOT NULL,
      question_mr TEXT NOT NULL,
      options_en_json JSONB NOT NULL,
      options_mr_json JSONB NOT NULL,
      correct_option_index INTEGER NOT NULL,
      explanation_en TEXT NOT NULL,
      explanation_mr TEXT NOT NULL,
      source TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'mr',
      source_file TEXT NOT NULL DEFAULT 'MPSC Syllabus',
      source_page TEXT NOT NULL DEFAULT 'Blueprint',
      verification_status TEXT NOT NULL DEFAULT 'verified_syllabus',
      math_verified_by_code INTEGER NOT NULL DEFAULT 0,
      reference_material_id INTEGER,
      verified_by_second_ai INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_question_bank_filter
      ON question_bank(is_active, subject, difficulty, topic);

    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT '';
    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS sub_subject TEXT NOT NULL DEFAULT '';
    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS source_file TEXT NOT NULL DEFAULT 'MPSC Syllabus';
    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS source_page TEXT NOT NULL DEFAULT 'Blueprint';
    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'verified_syllabus';
    ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS math_verified_by_code INTEGER NOT NULL DEFAULT 0;

    CREATE TABLE IF NOT EXISTS reference_materials (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS question_reports (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      mock_test_id TEXT,
      attempt_id INTEGER,
      track_id TEXT,
      subject TEXT,
      topic TEXT,
      question_snapshot_json JSONB NOT NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      reviewed_by_user_id INTEGER,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS paper_id TEXT NOT NULL DEFAULT '';
    ALTER TABLE mock_tests ADD COLUMN IF NOT EXISTS paper_id TEXT NOT NULL DEFAULT '';

    DROP VIEW IF EXISTS attempts;
    CREATE VIEW attempts AS SELECT * FROM test_attempts;
    DROP VIEW IF EXISTS cached_tests;
    CREATE VIEW cached_tests AS SELECT * FROM mock_tests;
    CREATE OR REPLACE VIEW saved_tricks AS SELECT * FROM user_custom_tricks;
  `);

  await pgPool!.query(SUPABASE_RPC_SCHEMA_SQL);
}

async function deduplicateUsers(): Promise<void> {
  const users = await dbAll<{ id: number; phone: string }>('SELECT id, phone FROM users ORDER BY id ASC');
  const canonicalPrimary = new Map<string, { id: number; phone: string }>();

  for (const row of users) {
    const canonical = normalizePhoneForDb(row.phone);
    if (!canonical) continue;

    const primary = canonicalPrimary.get(canonical);
    if (!primary) {
      if (row.phone !== canonical) {
        const conflict = await dbGet<{ id: number }>('SELECT id FROM users WHERE phone = ? AND id != ?', [
          canonical,
          row.id,
        ]);
        if (!conflict) {
          await dbRun('UPDATE users SET phone = ? WHERE id = ?', [canonical, row.id]);
        }
      }
      canonicalPrimary.set(canonical, { id: row.id, phone: canonical });
      continue;
    }

    await dbRun('UPDATE mock_tests SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE test_attempts SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE pyq_analyses SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE mains_evaluations SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);

    const dupTrackProg = await dbAll<{ track_id: string; unlocked_up_to: number; updated_at: unknown }>(
      'SELECT track_id, unlocked_up_to, updated_at FROM track_progress WHERE user_id = ?',
      [row.id]
    );
    for (const tp of dupTrackProg) {
      await dbRun(
        `INSERT INTO track_progress (user_id, track_id, unlocked_up_to, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, track_id) DO UPDATE SET
           unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_progress.unlocked_up_to END,
           updated_at = excluded.updated_at`,
        [primary.id, tp.track_id, tp.unlocked_up_to, toIsoString(tp.updated_at)]
      );
    }

    const dupLenProg = await dbAll<{
      track_id: string;
      question_count: number;
      unlocked_up_to: number;
      updated_at: unknown;
    }>('SELECT track_id, question_count, unlocked_up_to, updated_at FROM track_length_progress WHERE user_id = ?', [
      row.id,
    ]);
    for (const lp of dupLenProg) {
      await dbRun(
        `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, track_id, question_count) DO UPDATE SET
           unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_length_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_length_progress.unlocked_up_to END,
           updated_at = excluded.updated_at`,
        [primary.id, lp.track_id, lp.question_count, lp.unlocked_up_to, toIsoString(lp.updated_at)]
      );
    }

    const dupHubs = await dbAll<{
      hub_id: string;
      unlocked: number;
      unlocked_by_attempt_id: number | null;
      unlocked_at: unknown;
    }>('SELECT hub_id, unlocked, unlocked_by_attempt_id, unlocked_at FROM mains_hub_unlocks WHERE user_id = ?', [
      row.id,
    ]);
    for (const h of dupHubs) {
      await dbRun(
        `INSERT INTO mains_hub_unlocks (user_id, hub_id, unlocked, unlocked_by_attempt_id, unlocked_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, hub_id) DO UPDATE SET
           unlocked = CASE WHEN excluded.unlocked > mains_hub_unlocks.unlocked THEN excluded.unlocked ELSE mains_hub_unlocks.unlocked END,
           unlocked_by_attempt_id = COALESCE(mains_hub_unlocks.unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
           unlocked_at = COALESCE(mains_hub_unlocks.unlocked_at, excluded.unlocked_at)`,
        [
          primary.id,
          h.hub_id,
          h.unlocked,
          h.unlocked_by_attempt_id,
          h.unlocked_at ? toIsoString(h.unlocked_at) : null,
        ]
      );
    }

    const dupHubLens = await dbAll<{
      hub_id: string;
      question_count: number;
      unlocked: number;
      unlocked_by_attempt_id: number | null;
      unlocked_at: unknown;
    }>(
      'SELECT hub_id, question_count, unlocked, unlocked_by_attempt_id, unlocked_at FROM mains_hub_length_unlocks WHERE user_id = ?',
      [row.id]
    );
    for (const hl of dupHubLens) {
      await dbRun(
        `INSERT INTO mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked, unlocked_by_attempt_id, unlocked_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, hub_id, question_count) DO UPDATE SET
           unlocked = CASE WHEN excluded.unlocked > mains_hub_length_unlocks.unlocked THEN excluded.unlocked ELSE mains_hub_length_unlocks.unlocked END,
           unlocked_by_attempt_id = COALESCE(mains_hub_length_unlocks.unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
           unlocked_at = COALESCE(mains_hub_length_unlocks.unlocked_at, excluded.unlocked_at)`,
        [
          primary.id,
          hl.hub_id,
          hl.question_count,
          hl.unlocked,
          hl.unlocked_by_attempt_id,
          hl.unlocked_at ? toIsoString(hl.unlocked_at) : null,
        ]
      );
    }

    const dupTricks = await dbAll<{
      trick_id: string;
      subject_id: string;
      topic: string;
      trick_json: unknown;
      source: string;
      created_at: unknown;
    }>('SELECT trick_id, subject_id, topic, trick_json, source, created_at FROM user_custom_tricks WHERE user_id = ?', [
      row.id,
    ]);
    for (const t of dupTricks) {
      const jsonStr = typeof t.trick_json === 'string' ? t.trick_json : JSON.stringify(t.trick_json);
      await dbRun(
        `INSERT INTO user_custom_tricks (user_id, trick_id, subject_id, topic, trick_json, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, trick_id) DO NOTHING`,
        [primary.id, t.trick_id, t.subject_id, t.topic, jsonStr, t.source, toIsoString(t.created_at)]
      );
    }

    const dupBookmarks = await dbAll<{ trick_id: string; created_at: unknown }>(
      'SELECT trick_id, created_at FROM user_trick_bookmarks WHERE user_id = ?',
      [row.id]
    );
    for (const b of dupBookmarks) {
      await dbRun(
        `INSERT INTO user_trick_bookmarks (user_id, trick_id, created_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id, trick_id) DO NOTHING`,
        [primary.id, b.trick_id, toIsoString(b.created_at)]
      );
    }

    await dbRun('UPDATE custom_tricks SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);

    await dbRun('DELETE FROM users WHERE id = ?', [row.id]);
  }
}

export async function initDatabase(): Promise<void> {
  if (pgPool) {
    try {
      await initPostgresSchema();
      console.log('DB Connected: Supabase PostgreSQL');
    } catch (err) {
      throw new Error(
        `Failed to connect to Supabase PostgreSQL: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  } else {
    if (!env.isDev && !env.sqliteDbPath && !env.databaseUrl.startsWith('file:')) {
      throw new Error(
        '[DB] DATABASE_URL is required in production. Set your Supabase PostgreSQL connection string.'
      );
    }
    await initSqliteSchema();
    const mtCols = sqliteDb!
      .prepare('PRAGMA table_info(mock_tests)')
      .all() as { name: string }[];
    const mtNames = new Set(mtCols.map((c) => c.name));
    const missingMtCols: [string, string][] = [
      ['language', "TEXT NOT NULL DEFAULT ''"],
      ['test_type', "TEXT NOT NULL DEFAULT 'full'"],
      ['subject', "TEXT NOT NULL DEFAULT ''"],
      ['topics_json', "TEXT NOT NULL DEFAULT '[]'"],
      ['difficulty', "TEXT NOT NULL DEFAULT 'mixed'"],
      ['paper_id', "TEXT NOT NULL DEFAULT ''"],
    ];
    for (const [col, def] of missingMtCols) {
      if (!mtNames.has(col)) {
        sqliteDb!.exec(`ALTER TABLE mock_tests ADD COLUMN ${col} ${def};`);
      }
    }
    sqliteDb!.exec(
      'CREATE INDEX IF NOT EXISTS idx_mock_tests_lookup_lang ON mock_tests(user_id, track_id, test_number, question_count, language);'
    );

    const taCols = sqliteDb!
      .prepare('PRAGMA table_info(test_attempts)')
      .all() as { name: string }[];
    const taNames = new Set(taCols.map((c) => c.name));
    const missingTaCols: [string, string][] = [
      ['test_type', "TEXT NOT NULL DEFAULT 'full'"],
      ['subject', "TEXT NOT NULL DEFAULT ''"],
      ['topics_json', "TEXT NOT NULL DEFAULT '[]'"],
      ['language', "TEXT NOT NULL DEFAULT 'mr'"],
      ['difficulty', "TEXT NOT NULL DEFAULT 'mixed'"],
      ['per_question_results_json', "TEXT NOT NULL DEFAULT '[]'"],
      ['created_at', "TEXT NOT NULL DEFAULT ''"],
      ['paper_id', "TEXT NOT NULL DEFAULT ''"],
    ];
    for (const [col, def] of missingTaCols) {
      if (!taNames.has(col)) {
        sqliteDb!.exec(`ALTER TABLE test_attempts ADD COLUMN ${col} ${def};`);
      }
    }

    const qbCols = sqliteDb!
      .prepare('PRAGMA table_info(question_bank)')
      .all() as { name: string }[];
    const colNames = new Set(qbCols.map((c) => c.name));
    const missingCols: [string, string][] = [
      ['language', "TEXT NOT NULL DEFAULT ''"],
      ['sub_subject', "TEXT NOT NULL DEFAULT ''"],
      ['source_file', "TEXT NOT NULL DEFAULT 'MPSC Syllabus'"],
      ['source_page', "TEXT NOT NULL DEFAULT 'Blueprint'"],
      ['verification_status', "TEXT NOT NULL DEFAULT 'verified_syllabus'"],
      ['math_verified_by_code', 'INTEGER NOT NULL DEFAULT 0'],
    ];
    for (const [col, def] of missingCols) {
      if (!colNames.has(col)) {
        sqliteDb!.exec(`ALTER TABLE question_bank ADD COLUMN ${col} ${def};`);
      }
    }
    console.log('[DB] Using local SQLite database.');
  }
  await deduplicateUsers();
  await backfillAttemptMetadataAndSeenQuestions();
}

async function backfillAttemptMetadataAndSeenQuestions(): Promise<void> {
  // 1. Backfill test_type & subject & created_at on any legacy/incomplete rows
  await dbRun(
    `UPDATE test_attempts
     SET test_type = CASE WHEN test_number = 0 THEN 'subject' ELSE 'full' END
     WHERE (test_type IS NULL OR test_type = '' OR (test_number = 0 AND test_type NOT IN ('subject', 'lokseva_practice')))`
  );
  await dbRun(
    `UPDATE mock_tests
     SET test_type = CASE WHEN test_number = 0 THEN 'subject' ELSE 'full' END
     WHERE (test_type IS NULL OR test_type = '' OR (test_number = 0 AND test_type NOT IN ('subject', 'lokseva_practice')))`
  );
  await dbRun(
    `UPDATE test_attempts SET created_at = submitted_at WHERE created_at IS NULL OR created_at = ''`
  ).catch(() => {});

  const rowsNeedingBackfill = await dbAll<{
    id: number;
    user_id: number;
    mock_test_id: string;
    test_number: number;
    subject: string;
    answers_json: unknown;
    subject_breakdown_json: unknown;
    per_question_results_json: unknown;
    submitted_at: unknown;
    questions_json: unknown;
    mt_language: string;
    mt_topics: unknown;
    mt_difficulty: string;
  }>(
    `SELECT a.id, a.user_id, a.mock_test_id, a.test_number, a.subject,
            a.answers_json, a.subject_breakdown_json, a.per_question_results_json, a.submitted_at,
            m.questions_json, m.language AS mt_language, m.topics_json AS mt_topics, m.difficulty AS mt_difficulty
     FROM test_attempts a
     JOIN mock_tests m ON m.id = a.mock_test_id
     WHERE COALESCE(a.subject, '') = ''
        OR (a.per_question_results_json IS NULL OR CAST(a.per_question_results_json AS TEXT) IN ('[]', ''))
     LIMIT 300`
  );

  for (const row of rowsNeedingBackfill) {
    const breakdown = parseJsonCol<Array<{ subject?: string }>>(row.subject_breakdown_json, []);
    const questions = parseJsonCol<
      Array<{ id: string; subject?: string; topic?: string; correctOptionIndex?: number }>
    >(row.questions_json, []);
    const answers = parseJsonCol<Record<string, number | null>>(row.answers_json, {});

    const derivedSubject =
      row.test_number === 0
        ? breakdown[0]?.subject || questions[0]?.subject || 'Polity'
        : 'All Subjects';
    const perQuestionResults = questions.map((q) => {
      const sel = answers[q.id] ?? null;
      const corr = typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0;
      return {
        questionId: q.id,
        subject: q.subject || derivedSubject,
        topic: q.topic || q.subject || derivedSubject,
        selectedOption: sel,
        correctOption: corr,
        isCorrect: sel !== null && sel === corr,
        timeSpentSeconds: 0,
      };
    });

    const topicsArr = parseJsonCol<string[]>(row.mt_topics, []);
    const derivedTopics =
      topicsArr.length > 0
        ? topicsArr
        : Array.from(new Set(questions.map((q) => q.topic).filter(Boolean))).slice(0, 6);

    await dbRun(
      `UPDATE test_attempts
       SET test_type = ?,
           subject = ?,
           topics_json = ?,
           language = COALESCE(NULLIF(?, ''), language),
           difficulty = COALESCE(NULLIF(?, ''), difficulty),
           per_question_results_json = ?
       WHERE id = ?`,
      [
        row.test_number === 0 ? 'subject' : 'full',
        derivedSubject,
        JSON.stringify(derivedTopics),
        row.mt_language || 'mr',
        row.mt_difficulty || 'mixed',
        JSON.stringify(perQuestionResults),
        row.id,
      ]
    );
  }

  // 2. Seed user_seen_questions from past submitted test attempts if table is still empty
  const seenCount = await dbGet<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM user_seen_questions');
  if (Number(seenCount?.cnt ?? 0) === 0) {
    const pastTests = await dbAll<{
      user_id: number;
      questions_json: unknown;
      submitted_at: unknown;
    }>(
      `SELECT DISTINCT a.user_id, m.questions_json, a.submitted_at
       FROM test_attempts a
       JOIN mock_tests m ON m.id = a.mock_test_id
       ORDER BY a.submitted_at DESC
       LIMIT 150`
    );
    const cryptoMod = await import('node:crypto');
    for (const pt of pastTests) {
      const qs = parseJsonCol<Array<{ id?: string; subject?: string; topic?: string; question?: { en?: string; mr?: string } }>>(
        pt.questions_json,
        []
      );
      const seenIso = toIsoString(pt.submitted_at);
      for (const q of qs) {
        const stem = (q?.question?.en || q?.question?.mr || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (!stem) continue;
        const hash = cryptoMod.createHash('md5').update(stem).digest('hex');
        await dbRun(
          `INSERT INTO user_seen_questions (user_id, question_id, content_hash, normalized_stem, subject, topic, seen_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id, content_hash) DO NOTHING`,
          [pt.user_id, q.id || hash, hash, stem.slice(0, 500), q.subject || 'Polity', q.topic || '', seenIso]
        );
      }
    }
  }
}
