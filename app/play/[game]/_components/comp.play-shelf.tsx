import type { CSSProperties } from "react";
import { Apple } from "@/components/comp.item-tile";
import { MixedText } from "@/components/comp.mixed-text";
import { PICTURES } from "@/content/pictures";
import type { Level } from "@/content/types";
import { PictureArt } from "./comp.play-dots";

function LevelFace({ level, done }: { level: Level; done: boolean }) {
  if (level.engine === "connect-dots") {
    const picture = PICTURES[level.pictureId]!;
    return (
      <svg viewBox="0 0 400 400" aria-hidden="true" className="size-full">
        {done ? (
          <PictureArt picture={picture} />
        ) : (
          <>
            <polygon points={picture.points.map(({ x, y }) => `${x},${y}`).join(" ")} fill="var(--color-guide)" />
            <text className="board-text" x="200" y="215" fontSize="130">{level.tag}</text>
          </>
        )}
      </svg>
    );
  }
  if (level.engine === "match" && level.left !== "hijaiyah") {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full">
        {level.right === "count" ? (
          <Apple x={50} y={36} scale={1.5} />
        ) : (
          <path d="M20 22 74 48M20 48 74 22" stroke="var(--game-match)" strokeWidth="7" strokeLinecap="round" />
        )}
        <text className="board-text" x="50" y="80" fontSize="30">{level.tag}</text>
      </svg>
    );
  }
  return (
    <span aria-hidden="true" className="whitespace-nowrap text-[clamp(10px,3.3vw,15px)] wide:text-[16px] font-extrabold leading-none">
      <MixedText>{level.tag}</MixedText>
    </span>
  );
}

type Props = {
  levels: readonly Level[];
  currentId: string;
  doneIds: readonly string[];
  onPick: (level: Level) => void;
};

export function PlayShelf({ levels, currentId, doneIds, onPick }: Props) {
  return (
    <nav
      aria-label="Pilih tingkat"
      style={{ "--levels": levels.length } as CSSProperties}
      className="grid grid-cols-[repeat(var(--levels),minmax(0,76px))] justify-center gap-[clamp(5px,2vw,8px)] bg-table-edge px-3 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] wide:mr-3 wide:mb-3 wide:grid-cols-3 wide:rounded-sheet wide:p-3"
    >
      {levels.map((level) => {
        const done = doneIds.includes(level.id);
        const current = level.id === currentId;
        return (
          <button
            key={level.id}
            type="button"
            aria-label={`${level.name}${done ? ", selesai" : ""}`}
            aria-current={current}
            onClick={() => onPick(level)}
            className={`grid aspect-square place-items-center rounded-[14px] border-4 wide:aspect-auto wide:h-[clamp(44px,13vh,88px)] ${done ? "bg-done" : "bg-paper"} ${current ? "border-action" : "border-transparent"}`}
          >
            <LevelFace level={level} done={done} />
          </button>
        );
      })}
    </nav>
  );
}
