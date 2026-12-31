"use client";

import { useEffect } from "react";
import { startSync } from "@/lib/sync/client";

/** Keeps progress in step with the family's other devices. Shows nothing, and does nothing until a parent signs in. */
export function SyncRunner() {
  useEffect(startSync, []);
  return null;
}
