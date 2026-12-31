import type { ReactNode } from "react";
import type { GameId } from "@/content/types";

const uiText = { fontFamily: "var(--font-ui)", fontWeight: 800, textAnchor: "middle" } as const;

const ART: Record<GameId, ReactNode> = {
  "connect-dots": (
    <g fill="#fff" stroke="none">
      <path d="M18 62 43 22 73 47 103 17" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
      <circle cx="18" cy="62" r="9" />
      <circle cx="43" cy="22" r="9" />
      <circle cx="73" cy="47" r="9" />
      <circle cx="103" cy="17" r="9" />
    </g>
  ),
  match: <path d="M22 20 98 60M22 60 98 20" strokeWidth="7" />,
  trace: <path d="M58 10 27 48H93M71 30V68" strokeWidth="7" />,
  "listen-pick": (
    <>
      <path d="M37 30h14l18-16v52L51 50H37Z" fill="#fff" stroke="none" />
      <path d="M81 27q9 13 0 26M93 19q15 21 0 42" strokeWidth="7" />
    </>
  ),
  order: (
    <g fill="#fff" stroke="none" style={uiText}>
      <text x="28" y="60" fontSize="32">1</text>
      <text x="61" y="63" fontSize="44">2</text>
      <text x="98" y="67" fontSize="58">3</text>
    </g>
  ),
  pattern: (
    <>
      <circle cx="20" cy="42" r="14" fill="#fff" stroke="none" />
      <path d="M60 26 76 56H44Z" fill="#fff" stroke="none" />
      <circle cx="100" cy="42" r="14" strokeWidth="6" strokeLinecap="butt" strokeDasharray="6 5" />
    </>
  ),
  // Letters are placed one by one so they never join into a word.
  hijaiyah: (
    <g
      lang="ar"
      direction="rtl"
      fill="#fff"
      stroke="none"
      fontSize="56"
      style={{ fontFamily: "var(--font-arabic)", fontWeight: 700, textAnchor: "middle" }}
    >
      <text x="96" y="50">ا</text>
      <text x="63" y="50">ب</text>
      <text x="18" y="50">ت</text>
    </g>
  ),
};

export function HomeGameArt({ id }: { id: GameId }) {
  return (
    // Absolute, so the drawing never pushes the row taller than its share of the screen.
    <div className="relative min-h-0 w-full flex-1">
      <svg
        viewBox="0 0 120 80"
        aria-hidden="true"
        className="absolute inset-0 m-auto h-full max-h-[130px] w-[72%] overflow-visible"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ART[id]}
      </svg>
    </div>
  );
}
