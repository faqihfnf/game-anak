import { and, asc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { childProfiles, levelProgress } from "@/lib/db/schema";
import type { SyncRequest, SyncResponse } from "./protocol";

/**
 * Merges one device into the family and returns the result.
 *
 * The HTTP driver has no interactive transactions, so every step is safe on its own: each one only moves
 * a value forward, and repeating or interleaving them ends in the same place.
 *
 * `familyId` must come from the session. Every statement is limited to it, because the ids in `request`
 * come from a browser and may belong to somebody else.
 */
export async function syncFamily(
  db: Database,
  familyId: string,
  request: SyncRequest,
  now: number,
): Promise<SyncResponse> {
  const ofFamily = eq(childProfiles.familyId, familyId);

  if (request.removed.length > 0) {
    // The name goes too: only the fact that this id is gone has to stay.
    const removed = await db
      .update(childProfiles)
      .set({ deletedAt: new Date(now), nickname: "" })
      .where(and(ofFamily, inArray(childProfiles.id, request.removed), isNull(childProfiles.deletedAt)))
      .returning({ id: childProfiles.id });
    const ids = removed.map(({ id }) => id);
    if (ids.length > 0) await db.delete(levelProgress).where(inArray(levelProgress.childId, ids));
  }

  if (request.profiles.length > 0) {
    const newer = sql`excluded.updated_at > ${childProfiles.updatedAt}`;
    // `returning` skips rows that `setWhere` refused, so what is left belongs to this family.
    const owned = await db
      .insert(childProfiles)
      .values(
        request.profiles.map((profile, index) => ({
          id: profile.id,
          familyId,
          nickname: profile.nickname,
          avatar: profile.avatar,
          updatedAt: new Date(profile.updatedAt),
          resetAt: profile.resetAt ? new Date(profile.resetAt) : null,
          createdAt: new Date(now + index),
        })),
      )
      .onConflictDoUpdate({
        target: childProfiles.id,
        set: {
          nickname: sql`case when ${newer} then excluded.nickname else ${childProfiles.nickname} end`,
          avatar: sql`case when ${newer} then excluded.avatar else ${childProfiles.avatar} end`,
          updatedAt: sql`greatest(${childProfiles.updatedAt}, excluded.updated_at)`,
          resetAt: sql`greatest(${childProfiles.resetAt}, excluded.reset_at)`,
        },
        setWhere: and(ofFamily, isNull(childProfiles.deletedAt)),
      })
      .returning({ id: childProfiles.id, resetAt: childProfiles.resetAt });

    const resetAt = new Map(owned.map((child) => [child.id, child.resetAt?.getTime() ?? 0]));
    const finished = request.profiles.flatMap((profile) => {
      const since = resetAt.get(profile.id);
      if (since === undefined) return [];
      return Object.entries(profile.done)
        .filter(([, at]) => at >= since)
        .map(([levelId, at]) => ({ childId: profile.id, levelId, completedAt: new Date(at) }));
    });
    if (finished.length > 0) {
      await db
        .insert(levelProgress)
        .values(finished)
        .onConflictDoUpdate({
          target: [levelProgress.childId, levelProgress.levelId],
          set: { completedAt: sql`greatest(${levelProgress.completedAt}, excluded.completed_at)` },
        });
    }
    const cleared = owned.filter((child) => child.resetAt).map((child) => child.id);
    if (cleared.length > 0) {
      await db
        .delete(levelProgress)
        .where(
          and(
            inArray(levelProgress.childId, cleared),
            sql`${levelProgress.completedAt} < (select ${childProfiles.resetAt} from ${childProfiles} where ${childProfiles.id} = ${levelProgress.childId})`,
          ),
        );
    }
  }

  return readFamily(db, familyId);
}

async function readFamily(db: Database, familyId: string): Promise<SyncResponse> {
  const rows = await db
    .select({ child: childProfiles, levelId: levelProgress.levelId, completedAt: levelProgress.completedAt })
    .from(childProfiles)
    .leftJoin(
      levelProgress,
      and(
        eq(levelProgress.childId, childProfiles.id),
        // A slower request may still add an old row after the cleanup above.
        or(isNull(childProfiles.resetAt), gte(levelProgress.completedAt, childProfiles.resetAt)),
      ),
    )
    .where(eq(childProfiles.familyId, familyId))
    .orderBy(asc(childProfiles.createdAt), asc(childProfiles.id), asc(levelProgress.levelId));

  const response: SyncResponse = { profiles: [], removed: [] };
  for (const { child, levelId, completedAt } of rows) {
    if (child.deletedAt) {
      if (!response.removed.includes(child.id)) response.removed.push(child.id);
      continue;
    }
    let profile = response.profiles.at(-1);
    if (profile?.id !== child.id) {
      profile = {
        id: child.id,
        nickname: child.nickname,
        avatar: child.avatar,
        updatedAt: child.updatedAt.getTime(),
        resetAt: child.resetAt?.getTime() ?? 0,
        done: {},
      };
      response.profiles.push(profile);
    }
    if (levelId && completedAt) profile!.done[levelId] = completedAt.getTime();
  }
  return response;
}
