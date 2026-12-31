import type { CSSProperties } from "react";
import { ItemFace } from "@/components/comp.item-tile";
import { CHOICE_SPOTS } from "@/lib/engines/choices";
import { currentPattern, ROW_ID, ROW_SPOTS, type PatternState } from "@/lib/engines/pattern";
import type { ViewProps } from "./comp.play-board";
import { PlayChoices } from "./comp.play-choice";
import { PlayProgress } from "./comp.play-progress";

const FACE_SIZE = 45;

export function PlayPattern({ state, shake, control }: ViewProps<PatternState>) {
  const { sequence, answer, choices } = currentPattern(state);
  const gap = ROW_SPOTS[sequence.length]!;
  const from = state.answered === null ? null : CHOICE_SPOTS[state.answered]!;
  return (
    <>
      <PlayProgress total={state.questions.length} finished={state.index + (from ? 1 : 0)} />
      <g {...control(ROW_ID, `Pola: ${sequence.map((item) => item.value).join(", ")}. Dengar lagi`)}>
        {sequence.map((item, index) => (
          <g key={index} transform={`translate(${ROW_SPOTS[index]!.x} ${gap.y})`}>
            <ItemFace item={item} size={FACE_SIZE} />
          </g>
        ))}
      </g>
      <g transform={`translate(${gap.x} ${gap.y})`}>
        {from ? (
          <g
            key={state.index}
            className="fly"
            style={{ "--from-x": `${from.x - gap.x}px`, "--from-y": `${from.y - gap.y}px` } as CSSProperties}
          >
            <ItemFace item={answer} size={FACE_SIZE} />
          </g>
        ) : (
          <>
            <rect
              x="-27"
              y="-27"
              width="54"
              height="54"
              rx="14"
              fill="var(--color-empty)"
              stroke="#b8ad94"
              strokeWidth="4"
              strokeDasharray="8 7"
            />
            <text className="board-text" fontSize="28" y="2">?</text>
          </>
        )}
      </g>
      <PlayChoices
        choices={choices}
        answer={from ? answer.value : null}
        color="var(--game-trace)"
        shake={shake}
        control={control}
      />
    </>
  );
}
