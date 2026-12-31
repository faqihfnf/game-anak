import { PICTURES, type Picture } from "@/content/pictures";
import { dotId, type ConnectDotsState } from "@/lib/engines/connect-dots";
import type { Point } from "@/lib/engines/types";
import type { ViewProps } from "./comp.play-board";
import { PlayCrayon } from "./comp.play-crayon";
import { shakeClass } from "./use-play-engine";

const toPoints = (points: readonly Point[]) => points.map(({ x, y }) => `${x},${y}`).join(" ");

export function PictureArt({ picture }: { picture: Picture }) {
  return (
    <>
      {picture.back}
      <polygon
        points={toPoints(picture.points)}
        fill={picture.fill}
        stroke={picture.color}
        strokeWidth="11"
        strokeLinejoin="round"
      />
      {picture.front}
    </>
  );
}

export function PlayDots({ state, shake, guide, control }: ViewProps<ConnectDotsState>) {
  const picture = PICTURES[state.pictureId]!;
  if (state.done) {
    return (
      <g className="pop">
        <PictureArt picture={picture} />
      </g>
    );
  }
  const line = [...state.points.slice(0, state.step), ...(state.pointer ? [state.pointer] : [])];
  return (
    <>
      <polyline
        points={toPoints(line)}
        fill="none"
        stroke={picture.color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {state.points.map((point, index) => {
        const connected = index < state.step;
        const next = index === state.step && (guide || index === 0);
        return (
          <g key={dotId(index)} transform={`translate(${point.x} ${point.y})`}>
            <g className={shakeClass(shake, dotId(index))} {...control(dotId(index), `Titik ${index + 1}`)}>
              {next && <circle className="halo" r="31" fill={picture.color} opacity=".3" />}
              <circle
                r="22"
                fill={connected ? picture.color : "#fff"}
                stroke={connected ? picture.color : "var(--color-ink)"}
                strokeWidth="4"
              />
              <text className="board-text" fontSize="25" y="2" style={connected ? { fill: "#fff" } : undefined}>
                {index + 1}
              </text>
            </g>
          </g>
        );
      })}
      {state.pointer && <PlayCrayon at={state.pointer} color={picture.color} />}
    </>
  );
}
