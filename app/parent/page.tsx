import type { Metadata } from "next";
import { ParentFamily } from "./_components/comp.parent-family";
import { ParentProfiles } from "./_components/comp.parent-profiles";
import { ParentSettings } from "./_components/comp.parent-settings";

export const metadata: Metadata = { title: "Untuk orang tua" };

export default function ParentPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center p-4">
      <div className="rounded-sheet bg-paper p-6">
        <h1 className="mb-2 text-[26px] font-extrabold leading-tight">Untuk orang tua</h1>
        <p className="mb-3">
          Dampingi dan sebutkan angkanya bersama. Anak boleh menarik garis atau mengetuk satu per satu.
        </p>
        <ParentProfiles />
        <ParentFamily />
        <ParentSettings />
      </div>
    </main>
  );
}
