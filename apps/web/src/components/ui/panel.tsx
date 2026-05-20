import type { PropsWithChildren } from "react";
import { clsx } from "clsx";

export function Panel({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <section className={clsx("rounded-ui border border-line bg-panel p-4 shadow-[0_20px_60px_rgba(0,0,0,.2)]", className)}>{children}</section>;
}

export function SectionTitle({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-text">{title}</h2>
        {detail ? <p className="mt-1 text-xs text-muted">{detail}</p> : null}
      </div>
    </div>
  );
}
