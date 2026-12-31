/** Levels each child finished since the last rest. Kept per tab, so it survives a reload but not a new visit. */
const KEY = "belajar-session-levels";
export const LEVELS_BEFORE_REST = 3;

let counts: Record<string, number> | null = null;

function read(): Record<string, number> {
  if (!counts) {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
      counts = typeof stored === "object" && stored !== null ? (stored as Record<string, number>) : {};
    } catch {
      counts = {};
    }
  }
  return counts;
}

function store(profileId: string, count: number): void {
  counts = { ...read(), [profileId]: count };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(counts));
  } catch {
    // The count still lives in memory.
  }
}

const levelsPlayed = (profileId: string): number => Number(read()[profileId]) || 0;

export const countLevel = (profileId: string): void => store(profileId, levelsPlayed(profileId) + 1);
export const needsRest = (profileId: string): boolean => levelsPlayed(profileId) >= LEVELS_BEFORE_REST;
export const endRest = (profileId: string): void => store(profileId, 0);
