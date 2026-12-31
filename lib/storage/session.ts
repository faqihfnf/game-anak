/** Levels finished since the last rest. Kept per tab, so it survives a reload but not a new visit. */
const KEY = "belajar-session-levels";
export const LEVELS_BEFORE_REST = 3;

let count: number | null = null;

function levelsPlayed(): number {
  if (count === null) {
    try {
      count = Number(sessionStorage.getItem(KEY)) || 0;
    } catch {
      count = 0;
    }
  }
  return count;
}

function store(next: number): void {
  count = next;
  try {
    sessionStorage.setItem(KEY, String(next));
  } catch {
    // The count still lives in memory.
  }
}

export const countLevel = (): void => store(levelsPlayed() + 1);
export const needsRest = (): boolean => levelsPlayed() >= LEVELS_BEFORE_REST;
export const endRest = (): void => store(0);
