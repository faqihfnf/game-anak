import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Untuk orang tua" };

export default function ParentPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center p-4">
      <div className="rounded-sheet bg-paper p-6">
        <h1 className="mb-2 text-[26px] font-extrabold leading-tight">Untuk orang tua</h1>
        <p className="mb-4">Dampingi anak dan sebutkan angka atau hurufnya bersama.</p>
        <Link
          href="/"
          className="grid min-h-[50px] place-items-center rounded-full bg-action px-6 text-white shadow-[0_4px_0_var(--color-action-edge)]"
        >
          Kembali bermain
        </Link>
      </div>
    </main>
  );
}
