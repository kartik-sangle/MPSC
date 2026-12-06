import { db } from '../db/database.js';
import {
  EXAM_TRACKS,
  MAINS_HUB_META,
  PRELIMS_TO_MAINS_HUB,
} from '../data/syllabusKnowledgeBase.js';
import type { ExamTrackId, MainsHubId } from '../types.js';

const ALL_HUB_IDS: MainsHubId[] = ['group_c_mains', 'group_b_mains', 'rajya_seva_mains'];
export const SUPPORTED_QUESTION_LENGTHS = [25, 50, 100, 150] as const;

export function getLengthsForTrack(trackId: ExamTrackId): number[] {
  const meta = EXAM_TRACKS[trackId];
  return meta?.defaultQuestionCount === 150 ? [25, 50, 100, 150] : [25, 50, 100];
}

export function expandUnlockedLengthsFromPass(questionCount: number): number[] {
  if (questionCount >= 100) {
    return [25, 50, 100, 150];
  }
  if (questionCount === 50) {
    return [50];
  }
  return [25];
}

export function ensureUserMainsHubRows(userId: number): void {
  const stmtHub = db.prepare(
    `INSERT OR IGNORE INTO mains_hub_unlocks (user_id, hub_id, unlocked) VALUES (?, ?, 0)`
  );
  const stmtLen = db.prepare(
    `INSERT OR IGNORE INTO mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked) VALUES (?, ?, ?, 0)`
  );
  for (const hubId of ALL_HUB_IDS) {
    stmtHub.run(userId, hubId);
    for (const len of SUPPORTED_QUESTION_LENGTHS) {
      stmtLen.run(userId, hubId, len);
    }
  }
}

export function getUnlockedUpToByLength(
  userId: number,
  trackId: ExamTrackId
): Record<number, number> {
  const lengths = getLengthsForTrack(trackId);
  const now = new Date().toISOString();

  const insertStmt = db.prepare(
    `INSERT OR IGNORE INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
     VALUES (?, ?, ?, 1, ?)`
  );
  for (const len of lengths) {
    insertStmt.run(userId, trackId, len, now);
  }

  const rows = db
    .prepare(
      `SELECT question_count, unlocked_up_to FROM track_length_progress
       WHERE user_id = ? AND track_id = ?`
    )
    .all(userId, trackId) as { question_count: number; unlocked_up_to: number }[];

  const result: Record<number, number> = {};
  for (const len of lengths) {
    const found = rows.find((r) => r.question_count === len);
    result[len] = found?.unlocked_up_to ?? 1;
  }

  // Consistency backfill from persisted passed test_attempts (single source of truth)
  const passedAttempts = db
    .prepare(
      `SELECT test_number, question_count FROM test_attempts
       WHERE user_id = ? AND track_id = ? AND passed = 1`
    )
    .all(userId, trackId) as { test_number: number; question_count: number }[];

  for (const pa of passedAttempts) {
    const nextTest = Math.min(10, pa.test_number + 1);
    const affected = expandUnlockedLengthsFromPass(pa.question_count);
    for (const len of affected) {
      if (!lengths.includes(len)) continue;
      if (nextTest > result[len]) {
        result[len] = nextTest;
        db.prepare(
          `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(user_id, track_id, question_count)
           DO UPDATE SET unlocked_up_to = MAX(unlocked_up_to, excluded.unlocked_up_to), updated_at = excluded.updated_at`
        ).run(userId, trackId, len, nextTest, now);
      }
    }
  }

  return result;
}

export function recordLengthSyncedPass(
  userId: number,
  trackId: ExamTrackId,
  testNumber: number,
  questionCount: number,
  attemptId: number
): { unlockedNextTest: number | null; unlockedMainsHub: MainsHubId | null } {
  const now = new Date().toISOString();
  const lengths = getLengthsForTrack(trackId);
  const currentMap = getUnlockedUpToByLength(userId, trackId);
  const affected = expandUnlockedLengthsFromPass(questionCount);
  const nextTarget = Math.min(10, testNumber + 1);

  let unlockedNextTest: number | null = null;
  if (testNumber < 10 && nextTarget > (currentMap[questionCount] ?? 1)) {
    unlockedNextTest = nextTarget;
  }

  for (const len of affected) {
    if (!lengths.includes(len)) continue;
    const prev = currentMap[len] ?? 1;
    if (nextTarget > prev) {
      db.prepare(
        `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, track_id, question_count)
         DO UPDATE SET unlocked_up_to = MAX(unlocked_up_to, excluded.unlocked_up_to), updated_at = excluded.updated_at`
      ).run(userId, trackId, len, nextTarget, now);
    }
  }

  // Keep overall track_progress synced to max unlocked across lengths
  const maxUnlocked = Math.max(
    ...Object.values(getUnlockedUpToByLength(userId, trackId))
  );
  db.prepare(
    `INSERT INTO track_progress (user_id, track_id, unlocked_up_to, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, track_id)
     DO UPDATE SET unlocked_up_to = MAX(unlocked_up_to, excluded.unlocked_up_to), updated_at = excluded.updated_at`
  ).run(userId, trackId, maxUnlocked, now);

  const hubId = PRELIMS_TO_MAINS_HUB[trackId];
  let newlyUnlockedHub: MainsHubId | null = null;

  if (hubId && testNumber >= 1) {
    ensureUserMainsHubRows(userId);
    const prevLenRow = db
      .prepare(
        `SELECT unlocked FROM mains_hub_length_unlocks
         WHERE user_id = ? AND hub_id = ? AND question_count = ?`
      )
      .get(userId, hubId, questionCount) as { unlocked: number } | undefined;

    if (prevLenRow?.unlocked !== 1) {
      newlyUnlockedHub = hubId;
    }

    for (const len of affected) {
      db.prepare(
        `INSERT INTO mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked, unlocked_by_attempt_id, unlocked_at)
         VALUES (?, ?, ?, 1, ?, ?)
         ON CONFLICT(user_id, hub_id, question_count)
         DO UPDATE SET unlocked = 1,
           unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
           unlocked_at = COALESCE(unlocked_at, excluded.unlocked_at)`
      ).run(userId, hubId, len, attemptId, now);
    }

    db.prepare(
      `UPDATE mains_hub_unlocks
       SET unlocked = 1,
           unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?),
           unlocked_at = COALESCE(unlocked_at, ?)
       WHERE user_id = ? AND hub_id = ?`
    ).run(attemptId, now, userId, hubId);
  }

  return { unlockedNextTest, unlockedMainsHub: newlyUnlockedHub };
}

export function getMainsHubUnlocksByLength(
  userId: number,
  hubId: MainsHubId
): Record<number, boolean> {
  ensureUserMainsHubRows(userId);

  const rows = db
    .prepare(
      `SELECT question_count, unlocked FROM mains_hub_length_unlocks
       WHERE user_id = ? AND hub_id = ?`
    )
    .all(userId, hubId) as { question_count: number; unlocked: number }[];

  const map: Record<number, boolean> = { 25: false, 50: false, 100: false, 150: false };
  for (const r of rows) {
    map[r.question_count] = r.unlocked === 1;
  }

  // Consistency backfill from passed Prelims test_attempts
  const requiredPrelims = MAINS_HUB_META[hubId].requiredPrelimsTrackId;
  const passedPrelims = db
    .prepare(
      `SELECT id, question_count FROM test_attempts
       WHERE user_id = ? AND track_id = ? AND test_number >= 1 AND passed = 1
       ORDER BY id ASC`
    )
    .all(userId, requiredPrelims) as { id: number; question_count: number }[];

  if (passedPrelims.length > 0) {
    const now = new Date().toISOString();
    for (const pa of passedPrelims) {
      for (const len of expandUnlockedLengthsFromPass(pa.question_count)) {
        if (!map[len]) {
          map[len] = true;
          db.prepare(
            `UPDATE mains_hub_length_unlocks
             SET unlocked = 1, unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?), unlocked_at = COALESCE(unlocked_at, ?)
             WHERE user_id = ? AND hub_id = ? AND question_count = ?`
          ).run(pa.id, now, userId, hubId, len);
        }
      }
    }
    db.prepare(
      `UPDATE mains_hub_unlocks
       SET unlocked = 1,
           unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?),
           unlocked_at = COALESCE(unlocked_at, ?)
       WHERE user_id = ? AND hub_id = ?`
    ).run(passedPrelims[0].id, now, userId, hubId);
  }

  return map;
}

export function isMainsHubUnlocked(userId: number, hubId: MainsHubId): boolean {
  const byLen = getMainsHubUnlocksByLength(userId, hubId);
  return Object.values(byLen).some(Boolean);
}

export function isMainsHubUnlockedForLength(
  userId: number,
  hubId: MainsHubId,
  questionCount: number
): boolean {
  const byLen = getMainsHubUnlocksByLength(userId, hubId);
  return Boolean(byLen[questionCount]);
}

export function unlockMainsHubForPrelimsPass(
  userId: number,
  prelimsTrackId: ExamTrackId,
  testNumber: number,
  attemptId: number,
  questionCount = 100
): MainsHubId | null {
  const res = recordLengthSyncedPass(
    userId,
    prelimsTrackId,
    testNumber,
    questionCount,
    attemptId
  );
  return res.unlockedMainsHub;
}

export function getMainsHubStatuses(userId: number) {
  ensureUserMainsHubRows(userId);
  return Object.fromEntries(
    ALL_HUB_IDS.map((hubId) => {
      const meta = MAINS_HUB_META[hubId];
      const unlockedByLength = getMainsHubUnlocksByLength(userId, hubId);
      const unlocked = Object.values(unlockedByLength).some(Boolean);
      const row = db
        .prepare(`SELECT unlocked_at FROM mains_hub_unlocks WHERE user_id = ? AND hub_id = ?`)
        .get(userId, hubId) as { unlocked_at: string | null } | undefined;

      return [
        hubId,
        {
          ...meta,
          unlocked,
          unlockedByLength,
          unlockedAt: row?.unlocked_at ?? null,
        },
      ];
    })
  ) as Record<
    MainsHubId,
    (typeof MAINS_HUB_META)[MainsHubId] & {
      unlocked: boolean;
      unlockedByLength: Record<number, boolean>;
      unlockedAt: string | null;
    }
  >;
}
