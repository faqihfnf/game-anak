import { createState, isUntouched, type Profile, type SavedState } from "@/lib/storage/state";
import type { SyncRequest, SyncResponse } from "./protocol";

function mergeProfile(local: Profile, remote: Profile): Profile {
  const named = local.updatedAt > remote.updatedAt ? local : remote;
  const resetAt = Math.max(local.resetAt, remote.resetAt);
  const done: Record<string, number> = {};
  for (const [id, at] of [...Object.entries(local.done), ...Object.entries(remote.done)]) {
    if (at >= resetAt) done[id] = Math.max(at, done[id] ?? 0);
  }
  return { id: local.id, nickname: named.nickname, avatar: named.avatar, updatedAt: named.updatedAt, resetAt, done };
}

/**
 * Brings the server's answer into what the device has *now*. The child may have finished another level
 * while the request was on its way, so nothing local is ever replaced, only merged.
 */
export function mergeSynced(
  state: SavedState,
  sent: SyncRequest,
  received: SyncResponse,
  newId: () => string,
): SavedState {
  const removedHere = state.removed.filter((id) => !sent.removed.includes(id));
  const gone = new Set([...received.removed, ...removedHere]);
  const remote = new Map(received.profiles.filter(({ id }) => !gone.has(id)).map((profile) => [profile.id, profile]));

  const kept = state.profiles
    // The default child of a new device makes room for the family's own children.
    .filter((profile) => !gone.has(profile.id) && !(remote.size > 0 && !remote.has(profile.id) && isUntouched(profile)))
    .map((profile) => {
      const match = remote.get(profile.id);
      return match ? mergeProfile(profile, match) : profile;
    });
  const added = [...remote.values()].filter(({ id }) => !kept.some((profile) => profile.id === id));
  // Two devices may each remove the other's last child. There is always somebody to play as.
  const profiles = kept.length + added.length > 0 ? [...kept, ...added] : createState(newId).profiles;

  return {
    ...state,
    profiles,
    activeProfileId: profiles.some(({ id }) => id === state.activeProfileId) ? state.activeProfileId : profiles[0]!.id,
    removed: removedHere,
  };
}
