import Link from "next/link";
import { ICON_BUTTON_CLASS, IconButton } from "@/components/comp.icon-button";
import { AgainIcon, HomeIcon } from "@/components/comp.icons";
import { ParentButton } from "@/components/comp.parent-button";

export function PlayHeader({ title, onAgain }: { title: string; onAgain?: () => void }) {
  return (
    <header className="flex items-center gap-2 px-4 pt-[max(10px,env(safe-area-inset-top))] pb-1.5 wide:col-span-2">
      <Link href="/" aria-label="Kembali ke beranda" className={ICON_BUTTON_CLASS}>
        <HomeIcon />
      </Link>
      <h1 className="flex-1 text-[23px] font-extrabold leading-tight">{title}</h1>
      <IconButton label="Ulangi" onClick={onAgain}>
        <AgainIcon />
      </IconButton>
      <ParentButton />
    </header>
  );
}
