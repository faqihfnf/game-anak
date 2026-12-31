import { notFound } from "next/navigation";
import { GLYPHS } from "@/content/glyphs";
import { GlyphPreview } from "./_components/comp.glyph-preview";

/** Development only: check the shape, order and direction of every stroke. Open /dev/glyphs. */
export default function GlyphsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-4 lg:grid-cols-7">
      {Object.entries(GLYPHS).map(([glyph, strokes]) => (
        <GlyphPreview key={glyph} glyph={glyph} strokes={strokes} />
      ))}
    </main>
  );
}
