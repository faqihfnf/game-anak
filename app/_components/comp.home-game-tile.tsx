import Link from "next/link";
import type { Game } from "@/content/types";
import { HomeGameArt } from "./comp.home-game-art";

const TILE =
  "flex h-full min-h-0 flex-col items-center justify-center gap-1 rounded-[24px] px-2 py-3 text-white shadow-[0_5px_0_rgb(59_28_74/0.18)]";

export function HomeGameTile({ game }: { game: Game }) {
  const content = (
    <>
      <HomeGameArt id={game.id} />
      <span className="text-center text-[19px] font-extrabold leading-tight">{game.name}</span>
    </>
  );
  const style = { background: game.color };

  if (!game.ready) {
    return (
      <div className={`${TILE} opacity-45`} style={style} aria-disabled="true">
        {content}
        <span className="sr-only">Belum tersedia</span>
      </div>
    );
  }
  return (
    <Link href={`/play/${game.id}`} className={TILE} style={style}>
      {content}
    </Link>
  );
}
