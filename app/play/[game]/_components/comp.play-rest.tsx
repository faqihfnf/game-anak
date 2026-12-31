"use client";

import { useEffect, useRef } from "react";
import { speak } from "@/lib/audio/speak";
import { getSaved } from "@/lib/storage/progress";

const SleepingCat = () => (
  <svg viewBox="0 0 200 130" aria-hidden="true" className="mx-auto w-[150px]">
    <path d="M20 112h160" stroke="#f0a800" strokeWidth="10" strokeLinecap="round" />
    <path d="M45 108c0-62 30-84 58-84s55 24 55 84Z" fill="#f58a3c" />
    <path d="M62 42 58 8 88 27ZM144 42l4-34-30 19Z" fill="#f58a3c" />
    <path
      d="M72 62q9 9 18 0M112 62q9 9 18 0M94 80q7 7 14 0"
      fill="none"
      stroke="#3b1c4a"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

export function PlayRest({ onFinish, onContinue }: { onFinish: () => void; onContinue: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    if (getSaved().settings.sound) void speak([{ phrase: "rest" }]);
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="rest-title"
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[min(430px,calc(100%-32px))] rounded-sheet bg-paper p-6 text-center text-ink backdrop:bg-ink/80"
    >
      <SleepingCat />
      <h2 id="rest-title" className="mt-2 mb-2 text-[26px] font-extrabold leading-tight">
        Hebat! Istirahat dulu, ya
      </h2>
      <p className="mb-3">Sudah tiga permainan. Sekarang coba menggambar di kertas.</p>
      <button
        type="button"
        onClick={onFinish}
        className="min-h-[50px] w-full rounded-full bg-action px-6 text-white shadow-[0_4px_0_var(--color-action-edge)]"
      >
        Selesai
      </button>
      <button type="button" onClick={onContinue} className="mt-2 min-h-12 w-full underline">
        Lanjut satu putaran lagi
      </button>
    </dialog>
  );
}
