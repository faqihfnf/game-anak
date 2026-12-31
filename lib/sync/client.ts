import { getSaved, newId, subscribeSaved, updateSaved } from "@/lib/storage/progress";
import { mergeSynced } from "./merge";
import { toSyncRequest, type SyncResponse } from "./protocol";

/** What this device knows about its family. The session itself is a cookie that scripts cannot read. */
export type Family = {
  name: string;
  syncedAt: number | null;
  /** The server no longer accepts this device; a parent has to sign in again. */
  signedOut: boolean;
  phase: "idle" | "syncing" | "failed";
};

export type SignInOutcome = "ok" | "wrong" | "locked" | "offline" | "unavailable";

const KEY = "belajar-family";
const CHANGE_DELAY_MS = 2000;
const TIMEOUT_MS = 15_000;

const listeners = new Set<() => void>();
let family: Family | null | undefined;
let running: Promise<void> | null = null;
/** The request that the server already has an answer for; sending it again would change nothing. */
let settled = "";

function read(): Family | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Family> | null;
    if (typeof stored?.name !== "string") return null;
    const syncedAt = typeof stored.syncedAt === "number" ? stored.syncedAt : null;
    return { name: stored.name, syncedAt, signedOut: stored.signedOut === true, phase: "idle" };
  } catch {
    return null;
  }
}

export const getFamily = (): Family | null => (family === undefined ? (family = read()) : family);

function setFamily(next: Family | null): void {
  family = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify({ name: next.name, syncedAt: next.syncedAt, signedOut: next.signedOut }));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: the device stays signed in until the page closes.
  }
  listeners.forEach((listener) => listener());
}

function onOtherTab(event: StorageEvent): void {
  if (event.key !== KEY) return;
  family = read();
  listeners.forEach((listener) => listener());
}

export function subscribeFamily(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onOtherTab);
  };
}

const send = (method: "POST" | "DELETE", url: string, body: object = {}): Promise<Response> =>
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

async function exchange(): Promise<void> {
  const before = getFamily();
  if (!before || before.signedOut) return;
  if (!navigator.onLine) return setFamily({ ...before, phase: "failed" });
  setFamily({ ...before, phase: "syncing" });
  let outcome: Partial<Family> = { phase: "failed" };
  try {
    const sent = toSyncRequest(getSaved());
    const response = await send("POST", "/api/sync", sent);
    if (response.status === 401) {
      outcome = { phase: "idle", signedOut: true };
    } else if (response.ok) {
      const received = (await response.json()) as SyncResponse;
      // A parent may have signed out while this was on its way.
      if (!getFamily()) return;
      updateSaved((state) => {
        const next = mergeSynced(state, sent, received, newId);
        return JSON.stringify(next) === JSON.stringify(state) ? state : next;
      });
      settled = JSON.stringify(toSyncRequest(mergeSynced({ ...getSaved(), profiles: sent.profiles, removed: sent.removed }, sent, received, newId)));
      outcome = { phase: "idle", syncedAt: Date.now() };
    }
  } catch {
    // No internet, or a slow server. Everything is still on the device, and the next event tries again.
  }
  const now = getFamily();
  if (now) setFamily({ ...now, ...outcome });
}

/** One request at a time. */
export function syncNow(): Promise<void> {
  running ??= exchange().finally(() => (running = null));
  return running;
}

export async function signIn(name: string, password: string): Promise<SignInOutcome> {
  try {
    const response = await send("POST", "/api/session", { name, password });
    if (response.status === 401) return "wrong";
    if (response.status === 429) return "locked";
    if (!response.ok) return "unavailable";
    const answer = (await response.json()) as { family: string };
    setFamily({ name: answer.family, syncedAt: null, signedOut: false, phase: "idle" });
    void syncNow();
    return "ok";
  } catch {
    return "offline";
  }
}

/** Children and progress stay on the device; only the connection ends. False when there is no internet. */
export async function signOut(): Promise<boolean> {
  try {
    if (!(await send("DELETE", "/api/session")).ok) return false;
    setFamily(null);
    return true;
  } catch {
    return false;
  }
}

/** Syncs when the app opens, comes back to the front, gets internet back, or shortly after a change. */
export function startSync(): () => void {
  let timer: number | undefined;
  const now = () => void syncNow();
  const onVisible = () => document.visibilityState === "visible" && now();
  const onChange = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (JSON.stringify(toSyncRequest(getSaved())) === settled) return;
      // A request that is already on its way may have left without this change.
      void (running ?? Promise.resolve()).then(now);
    }, CHANGE_DELAY_MS);
  };
  const stop = subscribeSaved(onChange);
  window.addEventListener("online", now);
  document.addEventListener("visibilitychange", onVisible);
  now();
  return () => {
    window.clearTimeout(timer);
    stop();
    window.removeEventListener("online", now);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
