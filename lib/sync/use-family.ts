import { useSyncExternalStore } from "react";
import { getFamily, subscribeFamily, type Family } from "./client";

/** Null when this device is not signed in, and while the prerendered page is still loading. */
export const useFamily = (): Family | null => useSyncExternalStore(subscribeFamily, getFamily, () => null);
