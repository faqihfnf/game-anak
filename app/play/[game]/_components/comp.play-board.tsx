"use client";

import { useRef, type ComponentType, type KeyboardEvent, type PointerEvent } from "react";
import { MixedText } from "@/components/comp.mixed-text";
import { sentence } from "@/content/speech";
import type { Level } from "@/content/types";
import type { BaseState, Engine, Point } from "@/lib/engines/types";
import { useAudible } from "./use-audible";
import { usePlayEngine, type Shake } from "./use-play-engine";

export type ViewProps<S> = {
  state: S;
  shake: Shake;
  /** Setting: mark the next step. */
  guide: boolean;
  /** Props that make an SVG group work from the keyboard. */
  control: (itemId: string, label: string) => ControlProps;
};

type ControlProps = {
  role: "button";
  tabIndex: 0;
  "aria-label": string;
  onKeyDown: (event: KeyboardEvent<SVGElement>) => void;
};

type Props<L extends Level, S extends BaseState> = {
  engine: Engine<L, S>;
  level: L;
  View: ComponentType<ViewProps<S>>;
  guide: boolean;
  onComplete: () => void;
  onNext: () => void;
};

export function PlayBoard<L extends Level, S extends BaseState>({
  engine,
  level,
  View,
  guide,
  onComplete,
  onNext,
}: Props<L, S>) {
  const { state, shake, dispatch } = usePlayEngine(engine, level, onComplete);
  const audible = useAudible(state.prompt);
  const svg = useRef<SVGSVGElement>(null);
  const activePointer = useRef<number | null>(null);

  function toBoard(event: { clientX: number; clientY: number }): Point | null {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x, y };
  }

  function down(event: PointerEvent<SVGSVGElement>) {
    if (activePointer.current !== null || event.button !== 0) return;
    const point = toBoard(event);
    if (!point) return;
    // Also stops the browser from focusing the touched item.
    event.preventDefault();
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    dispatch({ type: "down", point });
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerId !== activePointer.current) return;
    // Slow devices merge moves; replaying them keeps a fast finger on its real path.
    const merged = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const each of merged.length > 0 ? merged : [event.nativeEvent]) {
      const point = toBoard(each);
      if (point) dispatch({ type: "move", point });
    }
  }

  function up(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerId !== activePointer.current) return;
    activePointer.current = null;
    const point = toBoard(event);
    dispatch(point ? { type: "up", point } : { type: "cancel" });
  }

  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerId !== activePointer.current) return;
    activePointer.current = null;
    dispatch({ type: "cancel" });
  }

  const control = (itemId: string, label: string): ControlProps => ({
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    onKeyDown: (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) dispatch({ type: "activate", itemId });
    },
  });

  return (
    <>
      <svg
        ref={svg}
        viewBox="0 -22 400 444"
        role="group"
        aria-label={level.name}
        data-testid="board"
        className="size-full touch-none overflow-visible px-3 wide:row-span-2"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
      >
        <rect x="6" y="-8" width="388" height="428" rx="22" fill="var(--color-table-edge)" />
        <rect x="6" y="-16" width="388" height="428" rx="22" fill="var(--color-paper)" />
        <View state={state} shake={shake} guide={guide} control={control} />
      </svg>
      <div className="flex min-h-[62px] items-center justify-center gap-4 px-4 py-1.5 text-center text-[26px] font-extrabold leading-tight">
        <p aria-live="polite">
          <MixedText>{state.prompt && !audible ? `Bacakan: ${sentence(state.prompt)}` : state.caption}</MixedText>
        </p>
        {state.done && (
          <button
            type="button"
            aria-label="Berikutnya"
            onClick={onNext}
            className="grid h-[50px] w-[92px] flex-none place-items-center rounded-full bg-action shadow-[0_4px_0_var(--color-action-edge)]"
          >
            <svg viewBox="0 0 32 24" aria-hidden="true" className="w-8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h23M18 3l9 9-9 9" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
}
