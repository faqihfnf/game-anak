export const MAX_PROFILES = 6;
export const NICKNAME_LENGTH = 12;

export type Profile = { id: string; nickname: string; avatar: string; done: string[] };

export type Settings = { sound: boolean; guide: boolean };

export type SavedState = {
  version: 1;
  activeProfileId: string;
  profiles: Profile[];
  settings: Settings;
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const text = (value: unknown, fallback: string): string => (typeof value === "string" && value ? value : fallback);

export function createState(newId: () => string): SavedState {
  const profile: Profile = { id: newId(), nickname: "Anak", avatar: "cat", done: [] };
  return { version: 1, activeProfileId: profile.id, profiles: [profile], settings: { sound: true, guide: true } };
}

function parseProfile(value: unknown): Profile | null {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const done = Array.isArray(value.done) ? value.done.filter((id): id is string => typeof id === "string") : [];
  return {
    id: value.id,
    nickname: text(value.nickname, "Anak"),
    avatar: text(value.avatar, "cat"),
    done: [...new Set(done)],
  };
}

/** Keeps everything that is still readable; null when nothing is. */
export function parseState(json: string | null): SavedState | null {
  let raw: unknown;
  try {
    raw = JSON.parse(json ?? "null");
  } catch {
    return null;
  }
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.profiles)) return null;
  const profiles = raw.profiles.map(parseProfile).filter((profile) => profile !== null);
  const first = profiles[0];
  if (!first) return null;
  const settings = isRecord(raw.settings) ? raw.settings : {};
  const active = profiles.find((profile) => profile.id === raw.activeProfileId) ?? first;
  return {
    version: 1,
    activeProfileId: active.id,
    profiles,
    settings: { sound: settings.sound !== false, guide: settings.guide !== false },
  };
}

export const activeProfile = (state: SavedState): Profile =>
  state.profiles.find((profile) => profile.id === state.activeProfileId) ?? state.profiles[0]!;

const updateActive = (state: SavedState, change: (profile: Profile) => Profile): SavedState => ({
  ...state,
  profiles: state.profiles.map((profile) => (profile.id === state.activeProfileId ? change(profile) : profile)),
});

export function withLevelDone(state: SavedState, levelId: string): SavedState {
  if (activeProfile(state).done.includes(levelId)) return state;
  return updateActive(state, (profile) => ({ ...profile, done: [...profile.done, levelId] }));
}

export const withoutProgress = (state: SavedState): SavedState =>
  updateActive(state, (profile) => ({ ...profile, done: [] }));

export const withSettings = (state: SavedState, change: Partial<Settings>): SavedState => ({
  ...state,
  settings: { ...state.settings, ...change },
});

/** Trims what a parent typed; an empty name keeps the fallback. */
export const cleanNickname = (typed: string, fallback: string): string =>
  typed.replace(/\s+/g, " ").trim().slice(0, NICKNAME_LENGTH).trim() || fallback;

export function withProfile(state: SavedState, profile: Pick<Profile, "id" | "nickname" | "avatar">): SavedState {
  if (state.profiles.length >= MAX_PROFILES || state.profiles.some((each) => each.id === profile.id)) return state;
  return { ...state, profiles: [...state.profiles, { ...profile, done: [] }] };
}

export const withProfileChange = (
  state: SavedState,
  id: string,
  change: Partial<Pick<Profile, "nickname" | "avatar">>,
): SavedState => ({
  ...state,
  profiles: state.profiles.map((profile) => (profile.id === id ? { ...profile, ...change } : profile)),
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
  return { ...state, profiles, activeProfileId: state.activeProfileId === id ? first.id : state.activeProfileId };
}
