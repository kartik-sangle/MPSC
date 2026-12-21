import { dbAll, dbGet, dbRun, toIsoString } from '../db/database.js';
import {
  EXAM_TRACKS,
  MAINS_HUB_META,
  PRELIMS_TO_MAINS_HUB,
} from '../data/syllabusKnowledgeBase.js';
import type { ExamTrackId, MainsHubId } from '../types.js';

const ALL_HUB_IDS: MainsHubId[] = [
  'group_c_mains',
  'group_b_mains',
  'rajya_seva_mains',
  'tech_mains',
];
export const SUPPORTED_QUESTION_LENGTHS = [25, 50, 80, 100, 150] as const;

export function getLengthsForTrack(trackId: ExamTrackId): number[] {
  const meta = EXAM_TRACKS[trackId];
  if (meta?.defaultQuestionCount === 150) return [25, 50, 100, 150];
  if (meta?.defaultQuestionCount === 80) return [25, 50, 80];
  return [25, 50, 100];
}

export function expandUnlockedLengthsFromPass(questionCount: number): number[] {
  if (questionCount >= 100) {
    return [25, 50, 100, 150];
  }
  if (questionCount === 80) {
    return [25, 50, 80];
  }
  if (questionCount === 50) {
    return [50];
  }
  return [25];
}

export async function ensureUserMainsHubRows(userId: number): Promise<void> {
  for (const hubId of ALL_HUB_IDS) {
    await dbRun(
      `INSERT INTO mains_hub_unlocks (user_id, hub_id, unlocked)
       VALUES (?, ?, 0)
       ON CONFLICT(user_id, hub_id) DO NOTHING`,
      [userId, hubId]
    );
    for (const len of SUPPORTED_QUESTION_LENGTHS) {
      await dbRun(
        `INSERT INTO mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked)
         VALUES (?, ?, ?, 0)
         ON CONFLICT(user_id, hub_id, question_count) DO NOTHING`,
        [userId, hubId, len]
      );
    }
  }
}

export async function getUnlockedUpToByLength(
  userId: number,
  trackId: ExamTrackId
): Promise<Record<number, number>> {
  const lengths = getLengthsForTrack(trackId);
  const now = new Date().toISOString();

  for (const len of lengths) {
    await dbRun(
      `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
       VALUES (?, ?, ?, 1, ?)
       ON CONFLICT(user_id, track_id, question_count) DO NOTHING`,
      [userId, trackId, len, now]
    );
  }

  const rows = await dbAll<{ question_count: number; unlocked_up_to: number }>(
    `SELECT question_count, unlocked_up_to FROM track_length_progress
     WHERE user_id = ? AND track_id = ?`,
    [userId, trackId]
  );

  const result: Record<number, number> = {};
  for (const len of lengths) {
    const found = rows.find((r) => r.question_count === len);
    result[len] = found?.unlocked_up_to ?? 1;
  }

  // Consistency backfill from persisted passed test_attempts (single source of truth, full mocks only)
  const passedAttempts = await dbAll<{ test_number: number; question_count: number }>(
    `SELECT test_number, question_count FROM test_attempts
     WHERE user_id = ? AND track_id = ? AND passed = 1 AND test_number >= 1`,
    [userId, trackId]
  );

  for (const pa of passedAttempts) {
    const nextTest = Math.min(10, pa.test_number + 1);
    const affected = expandUnlockedLengthsFromPass(pa.question_count);
    for (const len of affected) {
      if (!lengths.includes(len)) continue;
      if (nextTest > result[len]) {
        result[len] = nextTest;
        await dbRun(
          `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(user_id, track_id, question_count) DO UPDATE SET
             unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_length_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_length_progress.unlocked_up_to END,
             updated_at = excluded.updated_at`,
          [userId, trackId, len, nextTest, now]
        );
      }
    }
  }

  return result;
}

export async function recordLengthSyncedPass(
  userId: number,
  trackId: ExamTrackId,
  testNumber: number,
  questionCount: number,
  attemptId: number
): Promise<{ unlockedNextTest: number | null; unlockedMainsHub: MainsHubId | null }> {
  const now = new Date().toISOString();
  const lengths = getLengthsForTrack(trackId);
  const currentMap = await getUnlockedUpToByLength(userId, trackId);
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
      await dbRun(
        `INSERT INTO track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, track_id, question_count) DO UPDATE SET
           unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_length_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_length_progress.unlocked_up_to END,
           updated_at = excluded.updated_at`,
        [userId, trackId, len, nextTarget, now]
      );
    }
  }

  // Keep overall track_progress synced to max unlocked across lengths
  const maxUnlocked = Math.max(
    ...Object.values(await getUnlockedUpToByLength(userId, trackId))
  );
  await dbRun(
    `INSERT INTO track_progress (user_id, track_id, unlocked_up_to, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, track_id) DO UPDATE SET
       unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_progress.unlocked_up_to END,
       updated_at = excluded.updated_at`,
    [userId, trackId, maxUnlocked, now]
  );

  const hubId = PRELIMS_TO_MAINS_HUB[trackId];
  let newlyUnlockedHub: MainsHubId | null = null;

  if (hubId && testNumber >= 1) {
    await ensureUserMainsHubRows(userId);
    const prevLenRow = await dbGet<{ unlocked: number }>(
      `SELECT unlocked FROM mains_hub_length_unlocks
       WHERE user_id = ? AND hub_id = ? AND question_count = ?`,
      [userId, hubId, questionCount]
    );

    if (prevLenRow?.unlocked !== 1) {
      newlyUnlockedHub = hubId;
    }

    for (const len of affected) {
      await dbRun(
        `INSERT INTO mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked, unlocked_by_attempt_id, unlocked_at)
         VALUES (?, ?, ?, 1, ?, ?)
         ON CONFLICT(user_id, hub_id, question_count) DO UPDATE SET
           unlocked = 1,
           unlocked_by_attempt_id = COALESCE(mains_hub_length_unlocks.unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
           unlocked_at = COALESCE(mains_hub_length_unlocks.unlocked_at, excluded.unlocked_at)`,
        [userId, hubId, len, attemptId, now]
      );
    }

    await dbRun(
      `UPDATE mains_hub_unlocks
       SET unlocked = 1,
           unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?),
           unlocked_at = COALESCE(unlocked_at, ?)
       WHERE user_id = ? AND hub_id = ?`,
      [attemptId, now, userId, hubId]
    );
  }

  return { unlockedNextTest, unlockedMainsHub: newlyUnlockedHub };
}

export async function getMainsHubUnlocksByLength(
  userId: number,
  hubId: MainsHubId
): Promise<Record<number, boolean>> {
  await ensureUserMainsHubRows(userId);

  const rows = await dbAll<{ question_count: number; unlocked: number }>(
    `SELECT question_count, unlocked FROM mains_hub_length_unlocks
     WHERE user_id = ? AND hub_id = ?`,
    [userId, hubId]
  );

  const map: Record<number, boolean> = { 25: false, 50: false, 80: false, 100: false, 150: false };
  for (const r of rows) {
    map[r.question_count] = r.unlocked === 1;
  }

  // Consistency backfill from passed Prelims test_attempts
  const requiredPrelims = MAINS_HUB_META[hubId].requiredPrelimsTrackId;
  const passedPrelims = await dbAll<{ id: number; question_count: number }>(
    `SELECT id, question_count FROM test_attempts
     WHERE user_id = ? AND track_id = ? AND test_number >= 1 AND passed = 1
     ORDER BY id ASC`,
    [userId, requiredPrelims]
  );

  if (passedPrelims.length > 0) {
    const now = new Date().toISOString();
    for (const pa of passedPrelims) {
      for (const len of expandUnlockedLengthsFromPass(pa.question_count)) {
        if (!map[len]) {
          map[len] = true;
          await dbRun(
            `UPDATE mains_hub_length_unlocks
             SET unlocked = 1, unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?), unlocked_at = COALESCE(unlocked_at, ?)
             WHERE user_id = ? AND hub_id = ? AND question_count = ?`,
            [pa.id, now, userId, hubId, len]
          );
        }
      }
    }
    await dbRun(
      `UPDATE mains_hub_unlocks
       SET unlocked = 1,
           unlocked_by_attempt_id = COALESCE(unlocked_by_attempt_id, ?),
           unlocked_at = COALESCE(unlocked_at, ?)
       WHERE user_id = ? AND hub_id = ?`,
      [passedPrelims[0].id, now, userId, hubId]
    );
  }

  return map;
}

export async function isMainsHubUnlocked(userId: number, hubId: MainsHubId): Promise<boolean> {
  const byLen = await getMainsHubUnlocksByLength(userId, hubId);
  return Object.values(byLen).some(Boolean);
}

export async function isMainsHubUnlockedForLength(
  userId: number,
  hubId: MainsHubId,
  questionCount: number
): Promise<boolean> {
  const byLen = await getMainsHubUnlocksByLength(userId, hubId);
  return Boolean(byLen[questionCount]);
}

export async function unlockMainsHubForPrelimsPass(
  userId: number,
  prelimsTrackId: ExamTrackId,
  testNumber: number,
  attemptId: number,
  questionCount = 100
): Promise<MainsHubId | null> {
  const res = await recordLengthSyncedPass(
    userId,
    prelimsTrackId,
    testNumber,
    questionCount,
    attemptId
  );
  return res.unlockedMainsHub;
}

export async function getMainsHubStatuses(userId: number) {
  await ensureUserMainsHubRows(userId);
  const entries = await Promise.all(
    ALL_HUB_IDS.map(async (hubId) => {
      const meta = MAINS_HUB_META[hubId];
      const unlockedByLength = await getMainsHubUnlocksByLength(userId, hubId);
      const unlocked = Object.values(unlockedByLength).some(Boolean);
      const row = await dbGet<{ unlocked_at: string | null }>(
        `SELECT unlocked_at FROM mains_hub_unlocks WHERE user_id = ? AND hub_id = ?`,
        [userId, hubId]
      );

      return [
        hubId,
        {
          ...meta,
          unlocked,
          unlockedByLength,
          unlockedAt: row?.unlocked_at ? toIsoString(row.unlocked_at) : null,
        },
      ];
    })
  );

  return Object.fromEntries(entries) as Record<
    MainsHubId,
    (typeof MAINS_HUB_META)[MainsHubId] & {
      unlocked: boolean;
      unlockedByLength: Record<number, boolean>;
      unlockedAt: string | null;
    }
  >;
}
