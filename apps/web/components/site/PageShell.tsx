import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { Lines, Reveal } from "@/components/motion/Text";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (<><SiteHeader /><main id="main">{children}</main><SiteFooter /></>);
}

/** Page title block: section name as a quiet breadcrumb, one plain headline, one paragraph of what the page shows. */
export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className="container-x pb-10 pt-12 md:pb-14 md:pt-16">
        <div className="eyebrow flex items-center gap-3"><span className="h-2 w-2 bg-brand" aria-hidden />{eyebrow}</div>
        <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[1.0] tracking-[-0.04em]"><Lines>{[title]}</Lines></h1>
        {sub && <Reveal delay={0.15}><p className="mt-5 max-w-3xl text-[0.9688rem] leading-relaxed text-muted md:text-[1.0625rem]">{sub}</p></Reveal>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function Block({ eyebrow, title, sub, children, id }: { eyebrow?: string; title: string; sub?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-line py-12 md:py-16">
      <div className="container-x">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 className="mt-3 font-display text-[1.625rem] font-semibold leading-tight tracking-[-0.025em] md:text-[2.125rem]">{title}</h2>
        {sub && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted md:text-[0.9688rem]">{sub}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
