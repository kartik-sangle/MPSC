import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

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

export const usePostgres = isPostgresUrl(env.databaseUrl);

let sqliteDb: DatabaseSync | null = null;
let pgPool: Pool | null = null;

if (usePostgres) {
  const isLocalPg =
    env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1');
  pgPool = new Pool({
    connectionString: env.databaseUrl,
    ssl: isLocalPg ? undefined : { rejectUnauthorized: false },
  });
} else {
  const dbPath = resolveSqlitePath();
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  sqliteDb = new DatabaseSync(dbPath);
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  if (pgPool) {
    const result = await pgPool.query(convertPlaceholdersToPg(sql), params);
    return result.rows as T[];
  }
  return sqliteDb!.prepare(sql).all(...(params as SQLInputValue[])) as T[];
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  if (pgPool) {
    const result = await pgPool.query(convertPlaceholdersToPg(sql), params);
    return (result.rows[0] as T | undefined) ?? undefined;
  }
  return (sqliteDb!.prepare(sql).get(...(params as SQLInputValue[])) as T | undefined) ?? undefined;
}

export async function dbRun(
  sql: string,
  params: unknown[] = []
): Promise<{ changes: number }> {
  if (pgPool) {
    const result = await pgPool.query(convertPlaceholdersToPg(sql), params);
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
      time_taken_seconds INTEGER NOT NULL,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (mock_test_id) REFERENCES mock_tests(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_user_track
      ON test_attempts(user_id, track_id, test_number);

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

    CREATE TABLE IF NOT EXISTS user_trick_bookmarks (
      user_id INTEGER NOT NULL,
      trick_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, trick_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

async function initPostgresSchema(): Promise<void> {
  await pgPool!.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      phone TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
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
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, track_id)
    );

    CREATE TABLE IF NOT EXISTS mains_hub_unlocks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hub_id TEXT NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TEXT,
      PRIMARY KEY (user_id, hub_id)
    );

    CREATE TABLE IF NOT EXISTS track_length_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked_up_to INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, track_id, question_count)
    );

    CREATE TABLE IF NOT EXISTS mains_hub_length_unlocks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hub_id TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      unlocked INTEGER NOT NULL DEFAULT 0,
      unlocked_by_attempt_id INTEGER,
      unlocked_at TEXT,
      PRIMARY KEY (user_id, hub_id, question_count)
    );

    CREATE TABLE IF NOT EXISTS mock_tests (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      difficulty_tier INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      source TEXT NOT NULL,
      questions_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_mock_tests_lookup
      ON mock_tests(user_id, track_id, test_number, question_count);

    CREATE TABLE IF NOT EXISTS test_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mock_test_id TEXT NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      test_number INTEGER NOT NULL,
      question_count INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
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
      subject_breakdown_json TEXT NOT NULL,
      time_taken_seconds INTEGER NOT NULL,
      submitted_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_user_track
      ON test_attempts(user_id, track_id, test_number);

    CREATE TABLE IF NOT EXISTS pyq_analyses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      title TEXT NOT NULL,
      source_type TEXT NOT NULL,
      analysis_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mains_evaluations (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      paper TEXT NOT NULL,
      question_text TEXT NOT NULL,
      answer_text TEXT NOT NULL,
      max_marks INTEGER NOT NULL,
      language TEXT NOT NULL,
      evaluation_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL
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
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trick_id TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      trick_json TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, trick_id)
    );

    CREATE TABLE IF NOT EXISTS user_trick_bookmarks (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trick_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, trick_id)
    );
  `);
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

    // Merge duplicate account child records into primary.id
    await dbRun('UPDATE mock_tests SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE test_attempts SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE pyq_analyses SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);
    await dbRun('UPDATE mains_evaluations SET user_id = ? WHERE user_id = ?', [primary.id, row.id]);

    const dupTrackProg = await dbAll<{ track_id: string; unlocked_up_to: number; updated_at: string }>(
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
        [primary.id, tp.track_id, tp.unlocked_up_to, tp.updated_at]
      );
    }

    const dupLenProg = await dbAll<{
      track_id: string;
      question_count: number;
      unlocked_up_to: number;
      updated_at: string;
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
        [primary.id, lp.track_id, lp.question_count, lp.unlocked_up_to, lp.updated_at]
      );
    }

    const dupHubs = await dbAll<{
      hub_id: string;
      unlocked: number;
      unlocked_by_attempt_id: number | null;
      unlocked_at: string | null;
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
        [primary.id, h.hub_id, h.unlocked, h.unlocked_by_attempt_id, h.unlocked_at]
      );
    }

    const dupHubLens = await dbAll<{
      hub_id: string;
      question_count: number;
      unlocked: number;
      unlocked_by_attempt_id: number | null;
      unlocked_at: string | null;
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
        [primary.id, hl.hub_id, hl.question_count, hl.unlocked, hl.unlocked_by_attempt_id, hl.unlocked_at]
      );
    }

    const dupTricks = await dbAll<{
      trick_id: string;
      subject_id: string;
      topic: string;
      trick_json: string;
      source: string;
      created_at: string;
    }>('SELECT trick_id, subject_id, topic, trick_json, source, created_at FROM user_custom_tricks WHERE user_id = ?', [
      row.id,
    ]);
    for (const t of dupTricks) {
      await dbRun(
        `INSERT INTO user_custom_tricks (user_id, trick_id, subject_id, topic, trick_json, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, trick_id) DO NOTHING`,
        [primary.id, t.trick_id, t.subject_id, t.topic, t.trick_json, t.source, t.created_at]
      );
    }

    const dupBookmarks = await dbAll<{ trick_id: string; created_at: string }>(
      'SELECT trick_id, created_at FROM user_trick_bookmarks WHERE user_id = ?',
      [row.id]
    );
    for (const b of dupBookmarks) {
      await dbRun(
        `INSERT INTO user_trick_bookmarks (user_id, trick_id, created_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id, trick_id) DO NOTHING`,
        [primary.id, b.trick_id, b.created_at]
      );
    }

    await dbRun('DELETE FROM users WHERE id = ?', [row.id]);
  }
}

export async function initDatabase(): Promise<void> {
  if (pgPool) {
    await initPostgresSchema();
    console.log('[DB] Connected to PostgreSQL (DATABASE_URL).');
  } else {
    await initSqliteSchema();
    console.log('[DB] Using local SQLite database.');
  }
  await deduplicateUsers();
}
