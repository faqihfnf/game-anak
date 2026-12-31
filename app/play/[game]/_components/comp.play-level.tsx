import type { Level } from "@/content/types";
import { connectDots } from "@/lib/engines/connect-dots";
import { listenPick } from "@/lib/engines/listen-pick";
import { match } from "@/lib/engines/match";
import { order } from "@/lib/engines/order";
import { pattern } from "@/lib/engines/pattern";
import { trace } from "@/lib/engines/trace";
import { PlayBoard } from "./comp.play-board";
import { PlayDots } from "./comp.play-dots";
import { PlayListen } from "./comp.play-listen";
import { PlayMatch } from "./comp.play-match";
import { PlayOrder } from "./comp.play-order";
import { PlayPattern } from "./comp.play-pattern";
import { PlayTrace } from "./comp.play-trace";

type Props = { level: Level; guide: boolean; onComplete: () => void; onNext: () => void };

/** Pairs each engine with the view that draws it. */
export function PlayLevel({ level, ...rest }: Props) {
  switch (level.engine) {
    case "connect-dots":
      return <PlayBoard engine={connectDots} View={PlayDots} level={level} {...rest} />;
    case "match":
      return <PlayBoard engine={match} View={PlayMatch} level={level} {...rest} />;
    case "listen-pick":
      return <PlayBoard engine={listenPick} View={PlayListen} level={level} {...rest} />;
    case "order":
      return <PlayBoard engine={order} View={PlayOrder} level={level} {...rest} />;
    case "pattern":
      return <PlayBoard engine={pattern} View={PlayPattern} level={level} {...rest} />;
    case "trace":
      return <PlayBoard engine={trace} View={PlayTrace} level={level} {...rest} />;
  }
}
