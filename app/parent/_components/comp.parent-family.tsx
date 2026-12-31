"use client";

import { useState } from "react";
import { signIn, signOut, syncNow, type Family, type SignInOutcome } from "@/lib/sync/client";
import { useFamily } from "@/lib/sync/use-family";

const OUTLINE_BUTTON = "min-h-12 rounded-full border-2 border-ink px-4 disabled:opacity-60";
const INPUT = "mt-1 block min-h-12 w-full rounded-xl border-2 border-ink bg-white px-3";

const PROBLEMS: Record<Exclude<SignInOutcome, "ok">, string> = {
  wrong: "Nama keluarga atau kata sandi belum cocok. Periksa lagi, ya.",
  locked: "Terlalu banyak percobaan. Tunggu 15 menit, lalu coba lagi.",
  offline: "Belum ada internet. Permainan tetap bisa dipakai, dan kamu bisa masuk nanti.",
  unavailable: "Server belum bisa dihubungi. Coba lagi sebentar lagi.",
};

export function ParentFamily() {
  const family = useFamily();
  const [opened, setOpened] = useState(false);

  return (
    <section aria-labelledby="family-title" className="mb-4">
      <h2 id="family-title" className="mb-1 text-[20px] font-extrabold">
        Sinkron antarperangkat
      </h2>
      {family && !family.signedOut ? (
        <Connected family={family} />
      ) : (
        <>
          <p className="mb-2">
            {family
              ? `Perangkat ini perlu masuk lagi ke keluarga ${family.name}. Progres di sini tetap aman.`
              : "Masuk agar progres anak sama di HP dan tablet. Tanpa masuk, semua permainan tetap bisa dipakai."}
          </p>
          {opened || family ? (
            <SignInForm knownName={family?.name ?? ""} />
          ) : (
            <button type="button" onClick={() => setOpened(true)} className={`${OUTLINE_BUTTON} w-full`}>
              Masuk
            </button>
          )}
        </>
      )}
    </section>
  );
}

function Connected({ family }: { family: Family }) {
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState("");
  const when =
    family.syncedAt && new Date(family.syncedAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const status = {
    syncing: "Sedang menyinkronkan…",
    failed: "Belum tersambung. Akan dicoba lagi saat ada internet.",
    idle: when ? `Terakhir disinkronkan ${when}.` : "Belum pernah disinkronkan.",
  }[family.phase];

  async function leave() {
    setLeaving(true);
    setProblem("");
    if (await signOut()) return;
    setProblem("Belum berhasil keluar. Pastikan ada internet, lalu coba lagi.");
    setLeaving(false);
  }

  return (
    <>
      <p>
        Masuk sebagai keluarga <strong className="font-extrabold">{family.name}</strong>.
      </p>
      <p role="status" className="mb-2">
        {status}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={family.phase === "syncing"}
          onClick={() => void syncNow()}
          className={`${OUTLINE_BUTTON} flex-1`}
        >
          Sinkronkan
        </button>
        <button type="button" disabled={leaving} onClick={() => void leave()} className={`${OUTLINE_BUTTON} flex-1`}>
          Keluar
        </button>
      </div>
      {problem && (
        <p role="alert" className="mt-2">
          {problem}
        </p>
      )}
    </>
  );
}

function SignInForm({ knownName }: { knownName: string }) {
  const [name, setName] = useState(knownName);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  return (
    <form
      className="rounded-tile bg-empty p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setProblem("");
        const outcome = await signIn(name, password);
        // After "ok" this form is replaced by the connected view.
        if (outcome === "ok") return;
        setProblem(PROBLEMS[outcome]);
        setBusy(false);
      }}
    >
      <label className="block">
        Nama keluarga
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          autoComplete="username"
          autoCapitalize="none"
          className={INPUT}
        />
      </label>
      <label className="mt-2 block">
        Kata sandi
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete="current-password"
          className={INPUT}
        />
      </label>
      {problem && (
        <p role="alert" className="mt-2">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className="mt-3 min-h-12 w-full rounded-full bg-ink text-paper disabled:opacity-60">
        {busy ? "Sebentar…" : "Masuk"}
      </button>
    </form>
  );
}
