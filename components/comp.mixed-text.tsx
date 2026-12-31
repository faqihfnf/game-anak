const ARABIC = /([\u0600-\u06FF]+(?:–[\u0600-\u06FF]+)*)/;

/** Marks Arabic letters inside an Indonesian line, without turning the whole line right-to-left. */
export function MixedText({ children }: { children: string }) {
  return children.split(ARABIC).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} lang="ar" dir="rtl" className="font-arabic text-[1.35em] font-bold leading-none">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
