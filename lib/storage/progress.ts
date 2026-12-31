import { createState, parseState, type SavedState } from "./state";

const KEY = "belajar-v1";
const listeners = new Set<() => void>();
let current: SavedState | null = null;

/** crypto.randomUUID is missing on plain http, such as a phone opening the dev server over Wi-Fi. */
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function write(state: SavedState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage is full or blocked: progress lasts until the page closes.
  }
}

export function getSaved(): SavedState {
  if (!current) {
    const stored = read();
    current = parseState(stored, Date.now()) ?? createState(newId);
    // Also saves an upgrade from an older version, so its levels are dated only once.
    if (JSON.stringify(current) !== stored) write(current);
  }
  return current;
}

export function updateSaved(change: (state: SavedState) => SavedState): void {
  const next = change(getSaved());
  if (next === current) return;
  current = next;
  write(next);
  listeners.forEach((listener) => listener());
}

function onOtherTab(event: StorageEvent): void {
  if (event.key !== KEY) return;
  current = parseState(event.newValue, Date.now()) ?? current;
  listeners.forEach((listener) => listener());
}

export function subscribeSaved(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onOtherTab);
  };
}
