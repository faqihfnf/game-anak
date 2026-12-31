"use client";

import { Avatar } from "@/components/comp.avatar";
import { updateSaved } from "@/lib/storage/progress";
import { withActiveProfile } from "@/lib/storage/state";
import { useSaved } from "@/lib/storage/use-saved";

/** Lets a child pick their own animal. With one child there is nothing to choose, so nothing is shown. */
export function HomeProfiles() {
  const saved = useSaved();
  if (!saved || saved.profiles.length < 2) return null;
  return (
    <div role="group" aria-label="Siapa yang main?" className="flex flex-none flex-wrap justify-center gap-2 pb-3">
      {saved.profiles.map(({ id, nickname, avatar }) => {
        const active = id === saved.activeProfileId;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-label={nickname}
            onClick={() => updateSaved((state) => withActiveProfile(state, id))}
            className={`size-[52px] rounded-full border-4 p-0.5 transition-transform ${active ? "scale-110 border-action bg-paper" : "border-transparent bg-paper/60"}`}
          >
            <Avatar id={avatar} className="size-full" />
          </button>
        );
      })}
    </div>
  );
}
