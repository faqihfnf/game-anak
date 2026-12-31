import type { Level } from "@/content/types";
import { connectDots } from "@/lib/engines/connect-dots";
import { match } from "@/lib/engines/match";
import { PlayBoard } from "./comp.play-board";
import { PlayDots } from "./comp.play-dots";
import { PlayMatch } from "./comp.play-match";

type Props = { level: Level; guide: boolean; onComplete: () => void; onNext: () => void };

/** Pairs each engine with the view that draws it. */
export function PlayLevel({ level, ...rest }: Props) {
  switch (level.engine) {
    case "connect-dots":
      return <PlayBoard engine={connectDots} View={PlayDots} level={level} {...rest} />;
    case "match":
      return <PlayBoard engine={match} View={PlayMatch} level={level} {...rest} />;
    default:
      return null;
  }
}
