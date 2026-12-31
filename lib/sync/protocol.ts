import { AVATARS } from "@/content/avatars";
import { GAMES } from "@/content/games";
import { cleanNickname, isUntouched, type Profile, type SavedState } from "@/lib/storage/state";

/** What a device sends: everything it knows. The server merges, so sending it twice changes nothing. */
export type SyncRequest = { profiles: Profile[]; removed: string[] };

/** What comes back: the whole family after merging, and every child that was ever removed. */
export type SyncResponse = SyncRequest;

export const MAX_BODY_LENGTH = 200_000;
const MAX_PROFILES_PER_REQUEST = 24;
const MAX_REMOVED_PER_REQUEST = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const LEVEL_IDS = new Set(GAMES.flatMap((game) => game.levels.map((level) => level.id)));

/** A new device's default child stays home until someone plays or edits it. */
export const toSyncRequest = (state: SavedState): SyncRequest => ({
  profiles: state.profiles.filter((profile) => !isUntouched(profile)),
  removed: state.removed,
});

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

/** A device clock that runs ahead must not win forever. */
const time = (value: unknown, now: number): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(Math.floor(value), now) : 0;

function readProfile(value: unknown, now: number): Profile | null {
  if (!isRecord(value) || !isId(value.id)) return null;
  const done = Object.entries(isRecord(value.done) ? value.done : {})
    .map(([id, at]) => [id, time(at, now)] as const)
    .filter(([id, at]) => LEVEL_IDS.has(id) && at > 0);
  return {
    id: value.id,
    nickname: cleanNickname(typeof value.nickname === "string" ? value.nickname : "", "Anak"),
    avatar: AVATARS.some((avatar) => avatar.id === value.avatar) ? String(value.avatar) : "cat",
    updatedAt: time(value.updatedAt, now),
    resetAt: time(value.resetAt, now),
    done: Object.fromEntries(done),
  };
}

/** Nothing from a browser is trusted. Unreadable parts are skipped, so one bad entry cannot block the rest. */
export function readSyncRequest(body: unknown, now: number): SyncRequest | null {
  if (!isRecord(body) || !Array.isArray(body.profiles) || !Array.isArray(body.removed)) return null;
  const profiles = new Map<string, Profile>();
  for (const value of body.profiles.slice(0, MAX_PROFILES_PER_REQUEST)) {
    const profile = readProfile(value, now);
    if (profile) profiles.set(profile.id, profile);
  }
  return {
    profiles: [...profiles.values()],
    removed: [...new Set(body.removed.filter(isId))].slice(0, MAX_REMOVED_PER_REQUEST),
  };
}
