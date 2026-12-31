import type { ActionSectionProps } from "../types";

export function ActionSection({ title, children }: ActionSectionProps) {
  return (
    <section className="border-t border-border/70 pt-1.5 first:border-t-0">
      <h2 className="pb-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}
