"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "./comp.icon-button";
import { ParentIcon } from "./comp.icons";

const HOLD_MS = 2000;
const HINT_MS = 2500;

/** Opens the parent page after a two-second hold, so a child does not enter by accident. */
export function ParentButton() {
  const router = useRouter();
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(false);
  const holdTimer = useRef<number | undefined>(undefined);
  const hintTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current);
      window.clearTimeout(hintTimer.current);
    },
    [],
  );

  const open = () => {
    setHolding(false);
    router.push("/parent");
  };

  const start = () => {
    window.clearTimeout(hintTimer.current);
    setHint(false);
    setHolding(true);
    holdTimer.current = window.setTimeout(open, HOLD_MS);
  };

  const release = () => {
    if (!holding) return;
    window.clearTimeout(holdTimer.current);
    setHolding(false);
    setHint(true);
    hintTimer.current = window.setTimeout(() => setHint(false), HINT_MS);
  };

  return (
    <span className="relative flex-none">
      <IconButton
        label="Untuk orang tua. Tahan dua detik"
        className="touch-none"
        onPointerDown={start}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={(event) => event.preventDefault()}
        // Keyboard and screen readers send a click without a pointer (detail 0) and cannot hold.
        onClick={(event) => event.detail === 0 && open()}
      >
        <ParentIcon />
        <svg viewBox="0 0 48 48" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full! -rotate-90">
          <circle
            cx="24"
            cy="24"
            r="21"
            fill="none"
            stroke="var(--color-action)"
            strokeWidth="5"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={holding ? 0 : 1}
            opacity={holding ? 1 : 0}
            style={{ transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : "none" }}
          />
        </svg>
      </IconButton>
      {hint && (
        <span
          role="status"
          className="absolute right-0 top-14 z-10 w-max rounded-xl bg-ink px-3 py-1.5 text-[15px] text-paper"
        >
          Tahan 2 detik
        </span>
      )}
    </span>
  );
}
