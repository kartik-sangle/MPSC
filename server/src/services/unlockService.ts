import { db } from '../db/database.js';
import { MAINS_HUB_META, PRELIMS_TO_MAINS_HUB } from '../data/syllabusKnowledgeBase.js';
import type { ExamTrackId, MainsHubId } from '../types.js';

const ALL_HUB_IDS: MainsHubId[] = ['group_c_mains', 'group_b_mains', 'rajya_seva_mains'];

export function ensureUserMainsHubRows(userId: number): void {
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO mains_hub_unlocks (user_id, hub_id, unlocked) VALUES (?, ?, 0)`
  );
  for (const hubId of ALL_HUB_IDS) {
    stmt.run(userId, hubId);
  }
}

export function isMainsHubUnlocked(userId: number, hubId: MainsHubId): boolean {
  ensureUserMainsHubRows(userId);
  const row = db
    .prepare(`SELECT unlocked FROM mains_hub_unlocks WHERE user_id = ? AND hub_id = ?`)
    .get(userId, hubId) as { unlocked: number } | undefined;

  if (row?.unlocked === 1) {
    return true;
  }

  // Consistency check: if user already passed Prelims Mock Test 1 (>=40%) in test_attempts, persist unlock
  const requiredPrelims = MAINS_HUB_META[hubId].requiredPrelimsTrackId;
  const passedPrelims = db
    .prepare(
      `SELECT id FROM test_attempts
       WHERE user_id = ? AND track_id = ? AND test_number = 1 AND passed = 1
       ORDER BY id DESC LIMIT 1`
    )
    .get(userId, requiredPrelims) as { id: number } | undefined;

  if (passedPrelims) {
    db.prepare(
      `UPDATE mains_hub_unlocks
       SET unlocked = 1, unlocked_by_attempt_id = ?, unlocked_at = ?
       WHERE user_id = ? AND hub_id = ?`
    ).run(passedPrelims.id, new Date().toISOString(), userId, hubId);
    return true;
  }

  return false;
}

export function unlockMainsHubForPrelimsPass(
  userId: number,
  prelimsTrackId: ExamTrackId,
  testNumber: number,
  attemptId: number
): MainsHubId | null {
  const hubId = PRELIMS_TO_MAINS_HUB[prelimsTrackId];
  if (!hubId || testNumber !== 1) {
    return null;
  }

  ensureUserMainsHubRows(userId);
  const row = db
    .prepare(`SELECT unlocked FROM mains_hub_unlocks WHERE user_id = ? AND hub_id = ?`)
    .get(userId, hubId) as { unlocked: number } | undefined;

  if (row?.unlocked === 1) {
    return null;
  }

  db.prepare(
    `UPDATE mains_hub_unlocks
     SET unlocked = 1, unlocked_by_attempt_id = ?, unlocked_at = ?
     WHERE user_id = ? AND hub_id = ?`
  ).run(attemptId, new Date().toISOString(), userId, hubId);

  return hubId;
}

export function getMainsHubStatuses(userId: number) {
  ensureUserMainsHubRows(userId);
  return Object.fromEntries(
    ALL_HUB_IDS.map((hubId) => {
      const meta = MAINS_HUB_META[hubId];
      const unlocked = isMainsHubUnlocked(userId, hubId);
      const row = db
        .prepare(`SELECT unlocked_at FROM mains_hub_unlocks WHERE user_id = ? AND hub_id = ?`)
        .get(userId, hubId) as { unlocked_at: string | null } | undefined;

      return [
        hubId,
        {
          ...meta,
          unlocked,
          unlockedAt: row?.unlocked_at ?? null,
        },
      ];
    })
  ) as Record<
    MainsHubId,
    (typeof MAINS_HUB_META)[MainsHubId] & { unlocked: boolean; unlockedAt: string | null }
  >;
}
