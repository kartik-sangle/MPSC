import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

function resolveSqlitePath(): string {
  if (env.databaseUrl.startsWith('file:')) {
    const rawFile = env.databaseUrl.slice(5);
    return path.isAbsolute(rawFile) ? rawFile : path.resolve(serverRoot, rawFile);
  }
  if (env.databaseUrl && !env.databaseUrl.startsWith('file:')) {
    console.warn(
      '[DB] Non-file DATABASE_URL configured; falling back to persistent SQLite storage until external driver is attached.'
    );
  }
  if (env.sqliteDbPath) {
    return path.isAbsolute(env.sqliteDbPath)
      ? env.sqliteDbPath
      : path.resolve(serverRoot, env.sqliteDbPath);
  }
  return path.resolve(serverRoot, './data/mpsc.db');
}

const dbPath = resolveSqlitePath();
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);

export function initDatabase(): void {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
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
