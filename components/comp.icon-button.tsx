import type { ComponentPropsWithRef } from "react";

export const ICON_BUTTON_CLASS =
  "relative grid size-12 flex-none place-items-center rounded-full bg-paper text-ink shadow-[0_3px_0_var(--color-table-edge)] [&>svg]:size-[26px]";

type Props = Omit<ComponentPropsWithRef<"button">, "aria-label"> & { label: string };

export function IconButton({ label, className = "", type = "button", ...rest }: Props) {
  return <button {...rest} type={type} aria-label={label} className={`${ICON_BUTTON_CLASS} ${className}`} />;
}
