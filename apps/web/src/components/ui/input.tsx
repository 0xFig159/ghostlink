import type { InputHTMLAttributes } from "react";
import { clsx } from "clsx";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx("h-10 w-full rounded-ui border border-line bg-shell px-3 text-sm text-text outline-none placeholder:text-muted focus:border-cyan", props.className)} />;
}
