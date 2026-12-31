import { ItemFace, ItemTile } from "@/components/comp.item-tile";
import { itemLabel } from "@/content/items";
import type { Item } from "@/content/types";
import { CHOICE_SPOTS, choiceId } from "@/lib/engines/listen-pick";
import type { ViewProps } from "./comp.play-board";
import { shakeClass } from "./use-play-engine";

type Props = Pick<ViewProps<unknown>, "shake" | "control"> & {
  choices: readonly Item[];
  /** Set once the right answer is tapped. */
  answer: string | null;
  color: string;
};

/** The three answer tiles along the bottom of the board. */
export function PlayChoices({ choices, answer, color, shake, control }: Props) {
  return choices.map((item, index) => (
    <g key={choiceId(index)} transform={`translate(${CHOICE_SPOTS[index]!.x} ${CHOICE_SPOTS[index]!.y})`}>
      <g className={shakeClass(shake, choiceId(index))} {...control(choiceId(index), itemLabel(item))}>
        <ItemTile width={108} height={120} lockedColor={item.value === answer ? color : undefined}>
          <ItemFace item={item} size={64} />
        </ItemTile>
      </g>
    </g>
  ));
}
