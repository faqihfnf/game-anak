const MAX_REMOVED = 100;
export const MAX_PROFILES = 6;
export const NICKNAME_LENGTH = 12;

export type Profile = {
  id: string;
  nickname: string;
  avatar: string;
  /** When a parent last changed the name or avatar; 0 for the default child nobody has touched. */
  updatedAt: number;
  /** Levels finished before this moment do not count; 0 when progress was never cleared. */
  resetAt: number;
  /** Level id to the last time it was finished. */
  done: Record<string, number>;
};

export type Settings = { sound: boolean; guide: boolean };

export type SavedState = {
  version: 2;
  activeProfileId: string;
  profiles: Profile[];
  /** Children removed here that the server does not know about yet. */
  removed: string[];
  settings: Settings;
};

const DEFAULT_NICKNAME = "Anak";
const DEFAULT_AVATAR = "cat";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const text = (value: unknown, fallback: string): string => (typeof value === "string" && value ? value : fallback);

export function createState(newId: () => string): SavedState {
  const profile: Profile = { id: newId(), nickname: DEFAULT_NICKNAME, avatar: DEFAULT_AVATAR, updatedAt: 0, resetAt: 0, done: {} };
  return { version: 2, activeProfileId: profile.id, profiles: [profile], removed: [], settings: { sound: true, guide: true } };
}

const time = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0);

/** Version 1 kept a plain list of finished levels, without times. */
function parseDone(value: unknown, now: number): Record<string, number> {
  if (Array.isArray(value)) return Object.fromEntries(value.filter((id) => typeof id === "string").map((id) => [id, now]));
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([id, at]) => [id, time(at) || now]));
}

function parseProfile(value: unknown, now: number): Profile | null {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const nickname = text(value.nickname, DEFAULT_NICKNAME);
  const avatar = text(value.avatar, DEFAULT_AVATAR);
  const changed = nickname !== DEFAULT_NICKNAME || avatar !== DEFAULT_AVATAR;
  return {
    id: value.id,
    nickname,
    avatar,
    updatedAt: time(value.updatedAt) || (changed ? now : 0),
    resetAt: time(value.resetAt),
    done: parseDone(value.done, now),
  };
}

/** Keeps everything that is still readable; null when nothing is. Version 1 is upgraded, its levels dated `now`. */
export function parseState(json: string | null, now: number): SavedState | null {
  let raw: unknown;
  try {
    raw = JSON.parse(json ?? "null");
  } catch {
    return null;
  }
  if (!isRecord(raw) || (raw.version !== 1 && raw.version !== 2) || !Array.isArray(raw.profiles)) return null;
  const profiles = raw.profiles.map((profile) => parseProfile(profile, now)).filter((profile) => profile !== null);
  const first = profiles[0];
  if (!first) return null;
  const settings = isRecord(raw.settings) ? raw.settings : {};
  const active = profiles.find((profile) => profile.id === raw.activeProfileId) ?? first;
  return {
    version: 2,
    activeProfileId: active.id,
    profiles,
    removed: Array.isArray(raw.removed) ? raw.removed.filter((id) => typeof id === "string") : [],
    settings: { sound: settings.sound !== false, guide: settings.guide !== false },
  };
}

export const activeProfile = (state: SavedState): Profile =>
  state.profiles.find((profile) => profile.id === state.activeProfileId) ?? state.profiles[0]!;

const updateActive = (state: SavedState, change: (profile: Profile) => Profile): SavedState => ({
  ...state,
  profiles: state.profiles.map((profile) => (profile.id === state.activeProfileId ? change(profile) : profile)),
});

/** Playing a level again moves its time forward, so it counts even after progress was cleared on another device. */
export const withLevelDone = (state: SavedState, levelId: string, now: number): SavedState =>
  updateActive(state, (profile) => ({
    ...profile,
    // Clocks differ between devices: a level finished after clearing must never look older than it.
    done: { ...profile.done, [levelId]: Math.max(now, profile.resetAt) },
  }));

export const withoutProgress = (state: SavedState, now: number): SavedState =>
  updateActive(state, (profile) => ({
    ...profile,
    resetAt: Math.max(now, profile.resetAt, ...Object.values(profile.done).map((at) => at + 1)),
    done: {},
  }));

export const withSettings = (state: SavedState, change: Partial<Settings>): SavedState => ({
  ...state,
  settings: { ...state.settings, ...change },
});

/** Trims what a parent typed; an empty name keeps the fallback. */
export const cleanNickname = (typed: string, fallback: string): string =>
  typed.replace(/\s+/g, " ").trim().slice(0, NICKNAME_LENGTH).trim() || fallback;

export function withProfile(
  state: SavedState,
  profile: Pick<Profile, "id" | "nickname" | "avatar">,
  now: number,
): SavedState {
  if (state.profiles.length >= MAX_PROFILES || state.profiles.some((each) => each.id === profile.id)) return state;
  return { ...state, profiles: [...state.profiles, { ...profile, updatedAt: now, resetAt: 0, done: {} }] };
}

export const withProfileChange = (
  state: SavedState,
  id: string,
  change: Partial<Pick<Profile, "nickname" | "avatar">>,
  now: number,
): SavedState => ({
  ...state,
  profiles: state.profiles.map((profile) => 
    profile.id === id ? { ...profile, ...change, updatedAt: Math.max(now, profile.updatedAt + 1) } : profile,
  ),
});

export function withActiveProfile(state: SavedState, id: string): SavedState {
  if (id === state.activeProfileId || !state.profiles.some((profile) => profile.id === id)) return state;
  return { ...state, activeProfileId: id };
}

/** The last profile always stays. */
export function withoutProfile(state: SavedState, id: string): SavedState {
  const profiles = state.profiles.filter((profile) => profile.id !== id);
  const first = profiles[0];
  if (!first || profiles.length === state.profiles.length) return state;
  return {
    ...state,
    profiles,
    activeProfileId: state.activeProfileId === id ? first.id : state.activeProfileId,
    removed: [...state.removed, id].slice(-MAX_REMOVED),
  };
}

/** The default child a new device starts with, before anyone played or changed it. */
export const isUntouched = (profile: Profile): boolean =>
  profile.updatedAt === 0 && profile.resetAt === 0 && Object.keys(profile.done).length === 0;
