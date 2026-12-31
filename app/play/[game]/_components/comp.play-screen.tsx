"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { playableLevels } from "@/content/clips";
import type { Game, Level } from "@/content/types";
import { hasClip, stopSpeaking, unlockAudio } from "@/lib/audio/speak";
import { updateSaved } from "@/lib/storage/progress";
import { countLevel, endRest, needsRest } from "@/lib/storage/session";
import { activeProfile, withLevelDone, type SavedState } from "@/lib/storage/state";
import { useSaved } from "@/lib/storage/use-saved";
import { PlayHeader } from "./comp.play-header";
import { PlayLevel } from "./comp.play-level";
import { PlayRest } from "./comp.play-rest";
import { PlayShelf } from "./comp.play-shelf";

const SCREEN =
  "grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto_auto] overflow-hidden wide:grid-cols-[minmax(0,1fr)_minmax(240px,34vw)] wide:grid-rows-[auto_minmax(0,1fr)_auto]";

export function PlayScreen({ game }: { game: Game }) {
  const saved = useSaved();
  return (
    <main className={SCREEN}>{saved ? <PlayStage game={game} saved={saved} /> : <PlayHeader title={game.name} />}</main>
  );
}

/** Browser only: levels are shuffled, so they cannot be part of the prerendered page. */
function PlayStage({ game, saved }: { game: Game; saved: SavedState }) {
  const router = useRouter();
  const { id: profileId, done } = activeProfile(saved);
  const levels = playableLevels(game.levels, hasClip);
  const [level, setLevel] = useState<Level>(() => levels.find((each) => !done[each.id]) ?? levels[0]!);
  const [round, setRound] = useState(0);
  const [resting, setResting] = useState(() => needsRest(profileId));

  // Touch counts as a user gesture only when it ends, a mouse when it starts.
  useEffect(() => {
    const events = ["pointerdown", "pointerup", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, unlockAudio));
    return () => events.forEach((name) => window.removeEventListener(name, unlockAudio));
  }, []);

  function open(next: Level) {
    stopSpeaking();
    setLevel(next);
    setRound((value) => value + 1);
    setResting(needsRest(profileId));
  }

  function leaveRest() {
    endRest(profileId);
    setResting(false);
  }

  return (
    <>
      <PlayHeader title={game.name} onAgain={() => open(level)} />
      {resting ? (
        <>
          <div className="wide:row-span-2" />
          <div />
          <PlayRest
            onContinue={leaveRest}
            onFinish={() => {
              leaveRest();
              router.push("/");
            }}
          />
        </>
      ) : (
        <PlayLevel
          key={`${level.id}-${round}`}
          level={level}
          guide={saved.settings.guide}
          onComplete={() => {
            countLevel(profileId);
            updateSaved((state) => withLevelDone(state, level.id, Date.now()));
          }}
          onNext={() => open(levels[(levels.findIndex((each) => each.id === level.id) + 1) % levels.length]!)}
        />
      )}
      <PlayShelf levels={levels} currentId={level.id} doneIds={Object.keys(done)} onPick={open} />
    </>
  );
}
