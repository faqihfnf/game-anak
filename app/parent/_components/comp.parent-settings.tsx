"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { hasDeviceVoice, stopSpeaking, subscribeVoices } from "@/lib/audio/speak";
import { updateSaved } from "@/lib/storage/progress";
import { activeProfile, withoutProgress, withSettings, type Settings } from "@/lib/storage/state";
import { useSaved } from "@/lib/storage/use-saved";
import { useFamily } from "@/lib/sync/use-family";

export function ParentSettings() {
  const saved = useSaved();
  const family = useFamily();
  const router = useRouter();
  const voice = useSyncExternalStore(subscribeVoices, hasDeviceVoice, () => true);
  const [confirming, setConfirming] = useState(false);

  const change = (next: Partial<Settings>) => {
    updateSaved((state) => withSettings(state, next));
    if (next.sound === false) stopSpeaking();
  };
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
  const child = saved && activeProfile(saved);
  const finished = Object.keys(child?.done ?? {}).length;

  return (
    <>
      <h2 className="text-[20px] font-extrabold">Permainan</h2>
      <Toggle label="Suara" checked={saved?.settings.sound ?? true} onChange={(sound) => change({ sound })} />
      <Toggle
        label="Tandai titik berikutnya (Sambung titik)"
        checked={saved?.settings.guide ?? true}
        onChange={(guide) => change({ guide })}
      />
      <p className="mb-3">Matikan tanda ini bila anak sudah lancar, supaya ia mencari urutannya sendiri.</p>
      <p className="mb-3">
        {voice
          ? "Bila angka tidak terdengar, periksa volume dan suara bahasa Indonesia di perangkat."
          : "Perangkat ini belum punya suara bahasa Indonesia, jadi hanya nada yang berbunyi. Bacakan teks di bawah papan untuk anak, ya."}
      </p>
      <button
        type="button"
        onClick={back}
        className="min-h-[50px] w-full rounded-full bg-action px-6 text-white shadow-[0_4px_0_var(--color-action-edge)]"
      >
        Kembali bermain
      </button>
      {confirming ? (
        <div className="mt-4 rounded-tile bg-selected p-3">
          <p className="mb-2">
            Hapus tanda selesai {child?.nickname} di {finished} level{family && " di semua perangkat"}? Ini tidak bisa
            dibatalkan.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="min-h-12 flex-1 rounded-full border-2 border-ink"
              onClick={() => {
                updateSaved((state) => withoutProgress(state, Date.now()));
                setConfirming(false);
              }}
            >
              Hapus
            </button>
            <button type="button" className="min-h-12 flex-1 rounded-full bg-ink text-paper" onClick={() => setConfirming(false)}>
              Batal
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={finished === 0}
          onClick={() => setConfirming(true)}
          className="mt-2 min-h-12 w-full underline disabled:no-underline disabled:opacity-60"
        >
          {finished === 0 ? "Belum ada progres" : `Hapus progres ${child?.nickname}`}
        </button>
      )}
    </>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-[26px] flex-none accent-action"
      />
      {label}
    </label>
  );
}
