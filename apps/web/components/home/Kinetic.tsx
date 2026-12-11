"use client";
import { cn } from "@/lib/format";
import { Lines, Reveal } from "@/components/motion/Text";

export { EASE } from "@/components/motion/Text";

export const reveal = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
} as const;

/** Editorial section heading: "03 / 09 —— LABEL", a display headline with masked line reveal, an optional paragraph and action. */
export function SectionHead({ eyebrow, title, sub, align = "left", action, n, total, accent }: {
  eyebrow: string; title: React.ReactNode; sub?: string; align?: "left" | "center"; action?: React.ReactNode; n?: number; total?: number; accent?: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16", align === "center" && "lg:grid-cols-1")}>
      <div className="min-w-0">
        <div className="eyebrow flex items-center gap-3">
          {n ? <span className="text-fg">{String(n).padStart(2, "0")}{total ? <span className="text-subtle"> / {String(total).padStart(2, "0")}</span> : null}</span> : null}
          {n ? <span className="h-px w-10 bg-fg/30" aria-hidden /> : null}
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-4 font-display text-display font-semibold text-fg">
          <Lines>{typeof title === "string" ? [title] : title}</Lines>
          {accent ? <span className="block text-fg/40"><Lines delay={0.1}>{[accent]}</Lines></span> : null}
        </h2>
      </div>
      {(sub || action) && (
        <Reveal className="flex flex-col items-start gap-4 lg:pb-1.5" delay={0.15}>
          {sub && <p className="max-w-xl text-[0.9688rem] leading-relaxed text-muted">{sub}</p>}
          {action}
        </Reveal>
      )}
    </div>
  );
}
