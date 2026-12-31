import { currentQuestion, SPEAKER, SPEAKER_ID, type ListenPickState } from "@/lib/engines/listen-pick";
import type { ViewProps } from "./comp.play-board";
import { PlayChoices } from "./comp.play-choice";
import { PlayProgress } from "./comp.play-progress";

export function PlayListen({ state, shake, control }: ViewProps<ListenPickState>) {
  const { target, choices } = currentQuestion(state);
  return (
    <>
      <PlayProgress total={state.questions.length} finished={state.index + (state.answered ? 1 : 0)} />
      <g transform={`translate(${SPEAKER.x} ${SPEAKER.y})`}>
        <g {...control(SPEAKER_ID, "Dengar lagi")}>
          <circle r={SPEAKER.radius} fill="var(--game-listen-pick)" />
          <path d="M-26-9h12l16-14v46l-16-14h-12Z" fill="#fff" />
          <path d="M12-11q8 11 0 22M22-19q13 19 0 38" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
      <PlayChoices
        choices={choices}
        answer={state.answered ? target.value : null}
        color="var(--game-trace)"
        shake={shake}
        control={control}
      />
    </>
  );
}
