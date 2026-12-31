import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findGame, GAMES } from "@/content/games";
import { PlayScreen } from "./_components/comp.play-screen";

type Props = { params: Promise<{ game: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => GAMES.filter((game) => game.ready).map((game) => ({ game: game.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findGame((await params).game)?.name };
}

export default async function PlayPage({ params }: Props) {
  const game = findGame((await params).game);
  if (!game?.ready) notFound();
  return <PlayScreen game={game} />;
}
