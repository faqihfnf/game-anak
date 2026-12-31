import type { ReactNode } from "react";
import type { AvatarId } from "@/content/avatars";

const INK = "#3b1c4a";
const line = { fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const eyes = (y: number, gap: number) => (
  <g fill={INK}>
    <circle cx={50 - gap} cy={y} r="4.5" />
    <circle cx={50 + gap} cy={y} r="4.5" />
  </g>
);

const FACES: Record<AvatarId, ReactNode> = {
  cat: (
    <>
      <path d="M24 46 20 14 46 28ZM76 46 80 14 54 28Z" fill="#f58a3c" />
      <circle cx="50" cy="56" r="32" fill="#f58a3c" />
      {eyes(52, 13)}
      <path d="M43 65q3.5 5 7 0q3.5 5 7 0" {...line} />
      <path d="M12 56h12M76 56h12M14 68l11-3M75 65l11 3" {...line} strokeWidth="3" />
    </>
  ),
  rabbit: (
    <>
      <rect x="28" y="4" width="16" height="46" rx="8" fill="#e9dff2" />
      <rect x="56" y="4" width="16" height="46" rx="8" fill="#e9dff2" />
      <rect x="33" y="11" width="6" height="32" rx="3" fill="#f7a8b8" />
      <rect x="61" y="11" width="6" height="32" rx="3" fill="#f7a8b8" />
      <circle cx="50" cy="62" r="29" fill="#e9dff2" />
      {eyes(58, 12)}
      <circle cx="50" cy="68" r="4" fill="#e8433f" />
      <path d="M44 76q6 5 12 0" {...line} />
    </>
  ),
  bear: (
    <>
      <circle cx="25" cy="30" r="13" fill="#8a4b2a" />
      <circle cx="75" cy="30" r="13" fill="#8a4b2a" />
      <circle cx="50" cy="55" r="33" fill="#a9643b" />
      <ellipse cx="50" cy="67" rx="16" ry="12" fill="#ffd9a0" />
      {eyes(48, 14)}
      <ellipse cx="50" cy="62" rx="5" ry="4" fill={INK} />
      <path d="M44 71q6 4 12 0" {...line} strokeWidth="3" />
    </>
  ),
  chick: (
    <>
      <path d="M50 22c-9-3-9-13-2-17 0 5 4 5 6 2 4 6 2 12-4 15Z" fill="#f08a00" />
      <circle cx="50" cy="55" r="34" fill="#ffd84d" stroke="#f0a800" strokeWidth="3" />
      {eyes(50, 14)}
      <path d="M41 60h18l-9 12Z" fill="#f08a00" />
    </>
  ),
  frog: (
    <>
      <circle cx="30" cy="30" r="15" fill="#1b9a59" />
      <circle cx="70" cy="30" r="15" fill="#1b9a59" />
      <ellipse cx="50" cy="60" rx="37" ry="29" fill="#1b9a59" />
      <circle cx="30" cy="29" r="9" fill="#fff" />
      <circle cx="70" cy="29" r="9" fill="#fff" />
      {eyes(30, 20)}
      <path d="M30 64q20 15 40 0" {...line} />
    </>
  ),
  elephant: (
    <>
      <circle cx="20" cy="46" r="18" fill="#8ba6d8" />
      <circle cx="80" cy="46" r="18" fill="#8ba6d8" />
      <circle cx="20" cy="46" r="10" fill="#f7a8b8" />
      <circle cx="80" cy="46" r="10" fill="#f7a8b8" />
      <circle cx="50" cy="46" r="29" fill="#a9bfe6" />
      {eyes(42, 13)}
      <path d="M50 54v24q0 9 10 8" fill="none" stroke="#8ba6d8" strokeWidth="13" strokeLinecap="round" />
    </>
  ),
};

/** Unknown ids fall back to the cat, so an old save never breaks the home screen. */
export function Avatar({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      {FACES[id as AvatarId] ?? FACES.cat}
    </svg>
  );
}
