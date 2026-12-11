"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ARTICLES } from "@/lib/learn";
import { fmtPct, STATE_LABEL, useMarketFetch, type MoversResponse, type NewsResponse } from "@/lib/market";
import { useSessions } from "@/components/market/Sessions";
import { StatusBadge } from "@/components/market/Status";
import { SectionHead } from "./Kinetic";
import { Drift, Reveal, Scribble, Stagger, GradientWord, Lines } from "@/components/motion/Text";
import { Magnetic } from "@/components/motion/Magnetic";


export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return <section id={id} className={`relative scroll-mt-20 border-t border-line py-16 md:py-24 ${className}`}><div className="container-x">{children}</div></section>;
}

/* ---------------------------------------------------------------- Workflow (ink band, kinetic type) */
const STEPS: [string, string, string, string][] = [
  ["01", "Read", "Delayed quotes, candles, movers, news and the calendar, each labelled with its source and time.", "/markets"],
  ["02", "Test", "Replay a rule bar by bar on real history, with brokerage, STT, GST, stamp duty and slippage.", "/app/backtest"],
  ["03", "Rehearse", "Run it in a ₹10,00,000 virtual account at delayed prices. Nothing reaches a broker.", "/app/paper"],
  ["04", "Ask", "WaveAI explains the day's moves from the same data and drafts rules for you to confirm.", "/app/waveai"],
];

export function Workflow() {
  return (
    <section className="ink-zone relative overflow-hidden border-t border-line pb-20 pt-14 md:pb-28 md:pt-16" aria-labelledby="workflow-h">
      <Drift distance={120} className="pointer-events-none select-none" >
        <div aria-hidden className="whitespace-nowrap font-display text-[clamp(4rem,12vw,11rem)] font-bold leading-none tracking-[-0.05em] text-fg/[0.07]">
          Read — Test — Rehearse — Ask — Read — Test
        </div>
      </Drift>
      <div className="container-x relative mt-10 md:mt-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
          <div>
            <div className="eyebrow flex items-center gap-3"><span className="h-2 w-2 bg-brand" aria-hidden />How traders use it</div>
            <h2 id="workflow-h" className="mt-5 font-display text-display font-semibold">
              <Lines>{["One loop,"]}</Lines>
              <span className="block"><Lines delay={0.1}>{[<span key="a">four <Scribble kind="under" delay={0.7}><span>honest</span></Scribble> steps.</span>]}</Lines></span>
            </h2>
            <p className="mt-5 max-w-md text-[0.9688rem] leading-relaxed text-muted">Every step reads the same data. Backtests and paper trades are simulations; they do not promise future results.</p>
          </div>
          <Stagger className="border-t border-fg/70">
            {STEPS.map(([n, t, d, href]) => (
              <Link key={t} href={href} className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b border-line py-5 transition-colors hover:bg-fg/[0.03] md:grid-cols-[4rem_9rem_1fr_auto]">
                <span className="font-mono text-[11px] text-subtle">{n}</span>
                <span className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] transition-colors group-hover:text-brand">{t}</span>
                <span className="col-span-2 col-start-2 text-sm leading-relaxed text-muted md:col-span-1 md:col-start-auto">{d}</span>
                <ArrowRight size={16} className="hidden -translate-x-1 text-subtle transition-all duration-300 group-hover:translate-x-0 group-hover:text-brand md:block" />
              </Link>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Insights */
function FactCards() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const losers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=losers&limit=1", 120000);
  const news = useMarketFetch<NewsResponse>("/news?tags=economy&limit=1", 600000);
  const sess = useSessions();
  const open = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular" && s.state === "open");
  const total = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular").length;
  const g = movers.data?.rows[0], l = losers.data?.rows[0], n = news.data?.items[0];
  const facts = [
    { k: "Exchanges open now", v: sess.data ? `${open.length} of ${total}` : null, d: sess.data ? (open.map((s) => s.id).join(", ") || "None of the tracked exchanges is in its regular session") : null, s: "Exchange published hours" },
    { k: "Top NIFTY 50 gainer", v: g ? `${g.symbol} ${fmtPct(g.change_pct)}` : movers.data ? "—" : null, d: movers.data ? (g ? `${g.name} · vs previous close` : movers.data.note) : null, s: movers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Top NIFTY 50 decliner", v: l ? `${l.symbol} ${fmtPct(l.change_pct)}` : losers.data ? "—" : null, d: losers.data ? (l ? `${l.name} · vs previous close` : losers.data.note) : null, s: losers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Latest economy headline", v: n ? n.source : null, d: n ? n.title : null, s: n ? new Date(n.published_at * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }) + " IST" : "Publisher RSS", href: n?.url },
  ];
  return (
    <div className="grid sm:grid-cols-2 [&>*]:border-line max-sm:divide-y sm:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(odd)]:border-r">
      {facts.map((f) => (
        <div key={f.k} className="p-4">
          <div className="text-[13px] text-subtle">{f.k}</div>
          <div className="num mt-1.5 min-h-[1.75rem] font-display text-[1.375rem] font-semibold tracking-[-0.02em]">{f.v ?? <span className="inline-block h-5 w-32 animate-pulse rounded-sm bg-raised" />}</div>
          <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-muted">{f.href ? <a href={f.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">{f.d}</a> : f.d}</p>
          <div className="mt-2 text-[11px] text-subtle">Source: {f.s}</div>
        </div>
      ))}
    </div>
  );
}

export function Insights() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const picks = ["backtesting-pitfalls", "options-basics", "position-sizing", "reading-rsi"].map((s) => ARTICLES.find((a) => a.slug === s)!);
  return (
    <Section id="insights">
      <SectionHead n={6} total={8} eyebrow="Facts and education" title="What the data says today." accent="And how to read it."
        sub="The facts are computed from the same feeds as the board above; the articles explain the concepts behind them. We do not publish buy or sell calls."
        action={<Link href="/learn" className="btn-ghost h-10 shrink-0 px-4">All articles <ArrowRight size={14} /></Link>} />
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h3 className="eyebrow !text-fg">Today in the data</h3>
            {movers.data ? <StatusBadge status={movers.data.status} /> : null}
          </div>
          <FactCards />
        </div>
        <div className="flex flex-col gap-6">
          <div className="rounded-md border border-line bg-surface">
            <div className="border-b border-line px-4 py-3"><h3 className="eyebrow !text-fg">Learning articles</h3></div>
            <ul className="divide-y divide-line">
              {picks.map((a) => (
                <li key={a.slug}>
                  <Link href={`/learn/${a.slug}`} className="group flex items-baseline justify-between gap-4 px-4 py-3 hover:bg-raised">
                    <span className="font-medium leading-snug group-hover:text-accent">{a.title}</span>
                    <span className="shrink-0 text-[12px] text-subtle">{a.category} · {a.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-dashed border-line px-4 py-3.5">
            <h3 className="text-[13px] font-semibold">Research and recommendations</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">TradingWave does not publish buy or sell calls, price targets or daily outlooks. If research appears here, it will come from SEBI-registered research analysts and carry their registration details.</p>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Platform intro */
const TOOLS: { href: string; name: string; what: string; status: string }[] = [
  { href: "/platform/strategy-builder", name: "Strategy builder", what: "Entry and exit rules as blocks, plain English or JSON. Each save is a new version that a validator checks before it can run.", status: "Available" },
  { href: "/platform/ai-strategy", name: "WaveAI drafts", what: "Describe an idea; WaveAI writes the rules, lists its assumptions and waits for you to confirm. It cannot place orders.", status: "Available" },
  { href: "/platform/backtesting", name: "Backtesting", what: "Replays a strategy version bar by bar on real historical data, with brokerage, STT, GST, stamp duty and slippage. Same inputs, same result.", status: "Available" },
  { href: "/platform/paper-trading", name: "Paper trading", what: "Run a strategy in a virtual account at delayed market prices and track orders, positions and P&L. Nothing is sent to a broker.", status: "Available" },
  { href: "/platform/brokers", name: "Broker link", what: "Connect Angel One SmartAPI to view funds, positions, holdings and order history next to your strategies.", status: "Read-only" },
  { href: "/platform/risk-management", name: "Risk controls", what: "Stops, targets and trailing exits in every strategy, risk-based sizing, TOTP sign-in and a hash-chained audit log.", status: "Available" },
];

export function PlatformIntro() {
  return (
    <Section id="platform">
      <SectionHead n={7} total={8} eyebrow="Platform" title="Write a rule. Test it." accent="Then practise it."
        sub="The tools behind the market pages. Live order placement stays switched off until the SEBI retail-algo review, exchange approval and broker empanelment are complete."
        action={<Link href="/platform" className="btn-ghost h-10 shrink-0 px-4">Platform overview <ArrowRight size={14} /></Link>} />
      <div className="mt-10 border-t border-fg/80">
        <ul className="divide-y divide-line border-b border-line">
          {TOOLS.map((t, i) => (
            <li key={t.href}>
              <Link href={t.href} className="group grid gap-1 px-1 py-5 transition-colors hover:bg-fg/[0.03] md:grid-cols-[3rem_14rem_1fr_7rem_1rem] md:items-baseline md:gap-6">
                <span className="hidden font-mono text-[11px] text-subtle md:block">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] transition-colors group-hover:text-accent">{t.name}</span>
                <span className="text-sm leading-relaxed text-muted">{t.what}</span>
                <span className="text-[12px] text-subtle md:text-right">{t.status}</span>
                <ArrowRight size={14} className="hidden -translate-x-1 self-center text-subtle transition-all duration-300 group-hover:translate-x-0 group-hover:text-accent md:block" />
              </Link>
            </li>
          ))}
          <li className="grid gap-1 px-1 py-5 md:grid-cols-[3rem_14rem_1fr_7rem_1rem] md:items-baseline md:gap-6">
            <span className="hidden font-mono text-[11px] text-subtle md:block">07</span>
            <span className="font-display text-[1.125rem] font-semibold tracking-[-0.015em]">Live order placement</span>
            <span className="text-sm leading-relaxed text-muted">No API route places orders today. It will be enabled only after regulatory and broker approval.</span>
            <span className="text-[12px] text-warn md:text-right">Locked</span>
            <span />
          </li>
        </ul>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- How it is built */
const WHY: [string, string][] = [
  ["Data with provenance", "A scheduled pipeline fetches each instrument through a chain of free sources and records which one answered. Every price shows its source, status and update time."],
  ["Reproducible tests", "Backtests store their inputs and a result hash, and indicators are tested to use only bars up to their own. Indian charge schedules are versioned."],
  ["Account security", "TOTP two-factor sign-in, role-based access, broker credentials encrypted with AES-256-GCM, and an append-only audit log."],
];

export function WhyTradingWave() {
  return (
    <Section id="why">
      <SectionHead n={8} total={8} eyebrow="How it is built" title="Claims you can check." />
      <Stagger className="mt-10 grid gap-px border-y border-fg/80 bg-line md:grid-cols-3">
        {WHY.map(([t, d], i) => (
          <div key={t} className="h-full bg-bg py-6 md:px-6 md:first:pl-0">
            <div className="font-mono text-[11px] text-subtle">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="mt-3 font-display text-[1.25rem] font-semibold tracking-[-0.015em]">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </Stagger>
      <p className="mt-4 text-[13px] text-subtle">Backtests and paper trading are simulations and do not guarantee future results. <Link href="/data-sources" className="text-accent hover:underline">See every data source and its current status</Link>.</p>
    </Section>
  );
}

/* ---------------------------------------------------------------- CTA */
export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-line">
      <div className="container-x grid gap-10 py-20 md:py-28 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
        <div className="relative">
          <div aria-hidden className="absolute -left-3 top-[0.1em] hidden h-[1.9em] w-[1.9em] bg-brand font-display text-mega md:block" style={{ left: "38%" }} />
          <h2 className="relative font-display text-mega font-bold">
            <Lines>{["Start on the", <span key="f"><GradientWord text="free" from={0} to={1} delay={0.3} /> plan.</span>]}</Lines>
          </h2>
        </div>
        <Reveal className="lg:pb-4" delay={0.2}>
          <p className="max-w-md text-[0.9688rem] leading-relaxed text-muted">Market pages, the backtest lab, paper trading and WaveAI. No card required; two-factor sign-in available.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Magnetic><Link href="/signup" className="btn-primary group h-12 px-6 text-[14px]">Create a free account <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" /></Link></Magnetic>
            <Magnetic><Link href="/pricing" className="btn-ghost h-12 px-6 text-[14px]">See pricing</Link></Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export { STATE_LABEL };
