import { useSyncExternalStore } from "react";
import { getSaved, subscribeSaved } from "./progress";
import type { SavedState } from "./state";

/** Null while the prerendered page has not reached the browser's storage yet. */
export const useSaved = (): SavedState | null => useSyncExternalStore(subscribeSaved, getSaved, () => null);
