import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { clsx } from "clsx";

type Variant = "primary" | "ghost" | "line";

export function Button({ className, variant = "primary", ...props }: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>) {
  return (
    <button
      className={clsx(
        "inline-flex h-10 items-center justify-center gap-2 rounded-ui px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-mint text-slate-950 hover:bg-cyan",
        variant === "ghost" && "text-muted hover:bg-white/5 hover:text-text",
        variant === "line" && "border border-line bg-panel2 text-text hover:border-cyan/60",
        className
      )}
      {...props}
    />
  );
}
