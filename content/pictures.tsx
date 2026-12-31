import type { ReactNode } from "react";
import type { Point } from "@/lib/engines/types";

export type Picture = {
  name: string;
  color: string;
  fill: string;
  /** Dot order. */
  points: Point[];
  /** Drawn behind and over the finished shape. */
  back?: ReactNode;
  front: ReactNode;
};

const at = (...pairs: [number, number][]): Point[] => pairs.map(([x, y]) => ({ x, y }));

const eye = (x: number, y: number) => (
  <>
    <circle cx={x} cy={y} r="11" fill="#3b1c4a" />
    <circle cx={x + 4} cy={y - 4} r="4" fill="#fff" />
  </>
);

/** To add a picture, add one entry here and one level in games.ts. */
export const PICTURES: Record<string, Picture> = {
  house: {
    name: "Rumah",
    color: "#e8433f",
    fill: "#ffd9a0",
    points: at([95, 340], [95, 185], [200, 65], [305, 185], [305, 340]),
    front: (
      <>
        <path d="M95 185 200 65 305 185Z" fill="#e8433f" />
        <path d="M175 340v-85q25-28 50 0v85Z" fill="#8a4b2a" />
        <circle cx="213" cy="300" r="5" fill="#ffcb2e" />
        <path d="M116 215h40v40h-40ZM244 215h40v40h-40Z" fill="#5cc3ee" stroke="#fff" strokeWidth="6" />
        <circle cx="200" cy="140" r="17" fill="#ffe9c7" />
      </>
    ),
  },
  gem: {
    name: "Permata",
    color: "#0f9fc4",
    fill: "#4fd0ea",
    points: at([130, 85], [270, 85], [350, 180], [200, 345], [50, 180]),
    front: (
      <>
        <path d="M50 180 130 85 145 180ZM270 85 350 180H255Z" fill="#8fe6f5" />
        <path d="M130 85H270L255 180H145Z" fill="#c9f6fc" />
        <path d="M145 180H255L200 345Z" fill="#26b3d6" />
        <path d="M255 180H350L200 345Z" fill="#0f8fb4" />
      </>
    ),
  },
  mountain: {
    name: "Gunung",
    color: "#6b4bc4",
    fill: "#8b6fdc",
    points: at([40, 325], [135, 135], [200, 215], [270, 80], [360, 325]),
    back: <circle cx="80" cy="85" r="36" fill="#ffb21f" />,
    front: (
      <>
        <path d="M270 80 360 325H250L285 215 262 160Z" fill="#6b4bc4" />
        <path d="M135 135 164 171 145 187 128 172 108 189ZM270 80 298 156 276 142 258 162 237 144Z" fill="#fff" />
      </>
    ),
  },
  star: {
    name: "Bintang",
    color: "#f08a00",
    fill: "#ffc21c",
    points: at([200, 45], [242, 142], [347, 152], [268, 221], [291, 325], [200, 270], [109, 325], [132, 221], [53, 152], [158, 142]),
    front: (
      <>
        {eye(172, 190)}
        {eye(228, 190)}
        <path d="M178 220q22 24 44 0" fill="none" stroke="#3b1c4a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="146" cy="213" r="10" fill="#ff8f6b" />
        <circle cx="254" cy="213" r="10" fill="#ff8f6b" />
      </>
    ),
  },
  fish: {
    name: "Ikan",
    color: "#f2622e",
    fill: "#ff8b4d",
    points: at([45, 200], [105, 130], [185, 100], [260, 145], [350, 90], [325, 200], [350, 310], [260, 255], [185, 300], [105, 270]),
    back: (
      <>
        <circle cx="60" cy="110" r="10" fill="#9adcf2" />
        <circle cx="38" cy="78" r="7" fill="#9adcf2" />
      </>
    ),
    front: (
      <>
        <path d="M260 145 350 90 325 200 350 310 260 255Z" fill="#e8433f" />
        <path d="M150 113 185 100 203 111Q178 200 203 289L185 300 150 285Q124 200 150 113Z" fill="#fff" />
        <path d="M225 175q28 25 0 50" fill="none" stroke="#e8433f" strokeWidth="8" strokeLinecap="round" />
        {eye(103, 180)}
        <path d="M66 219q14 12 28 4" fill="none" stroke="#3b1c4a" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  rocket: {
    name: "Roket",
    color: "#2566d8",
    fill: "#eaf1ff",
    points: at([200, 40], [260, 130], [260, 230], [325, 320], [245, 305], [200, 345], [155, 305], [75, 320], [140, 230], [140, 130]),
    back: <path d="M165 305 200 400 235 305Z" fill="#ff9b21" />,
    front: (
      <>
        <path d="M200 40 260 130H140Z" fill="#e8433f" />
        <path d="M260 230 325 320 245 305ZM140 230 75 320 155 305Z" fill="#2566d8" />
        <path d="M155 305 200 345 245 305Z" fill="#8ba6d8" />
        <circle cx="200" cy="190" r="31" fill="#2566d8" />
        <circle cx="200" cy="190" r="20" fill="#8fe0fa" />
      </>
    ),
  },
};
