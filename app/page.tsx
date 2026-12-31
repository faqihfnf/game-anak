import { ParentButton } from "@/components/comp.parent-button";
import { GAMES } from "@/content/games";
import { HomeGameTile } from "./_components/comp.home-game-tile";
import { HomeProfiles } from "./_components/comp.home-profiles";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1100px] flex-col px-4 pt-[max(10px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]">
      <header className="flex flex-none items-center justify-between pb-3.5">
        <h1 className="text-[25px] font-extrabold leading-tight">Main apa hari ini?</h1>
        <ParentButton />
      </header>
      <HomeProfiles />
      <ul className="grid flex-1 auto-rows-[minmax(116px,1fr)] grid-cols-2 gap-3 landscape:md:grid-cols-4">
        {GAMES.map((game) => (
          <li key={game.id} className="last:col-span-2">
            <HomeGameTile game={game} />
          </li>
        ))}
      </ul>
    </main>
  );
}
