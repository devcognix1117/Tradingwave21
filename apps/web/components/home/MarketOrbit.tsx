"use client";
/* The market orbit: twelve real instruments circle a centre dial. Whichever card crosses the orange gate (upper right)
   hands off to the dial through an orange connector; hover pauses the ring, a click or tap picks a market.
   Every value is the real quote from the market store, with its status, source and update time. Positions are written
   straight to the DOM from one requestAnimationFrame loop, so the ring costs no React renders while it turns. */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/format";
import { fmtChange, fmtPct, fmtPrice, useMarketFetch, useMarketSubscription, useQuote, type BarsResponse, type QuoteItem } from "@/lib/market";
import { Ago, StatusBadge } from "@/components/market/Status";
import { EASE } from "@/components/motion/Text";

type Node = { id: string; ex: string; region: string; name: string };
export const ORBIT: Node[] = [
  { id: "NIFTY50", ex: "NSE", region: "India", name: "NIFTY 50" },
  { id: "SENSEX", ex: "BSE", region: "India", name: "SENSEX" },
  { id: "BANKNIFTY", ex: "NSE", region: "India", name: "BANK NIFTY" },
  { id: "USDINR", ex: "FX", region: "Currencies", name: "USD/INR" },
  { id: "GOLD", ex: "COMEX", region: "Metals · futures", name: "Gold" },
  { id: "WTI", ex: "NYMEX", region: "Energy · futures", name: "WTI Crude" },
  { id: "BTCUSD", ex: "Crypto", region: "Crypto · 24×7", name: "BTC/USD" },
  { id: "ETHUSD", ex: "Crypto", region: "Crypto · 24×7", name: "ETH/USD" },
  { id: "SPX", ex: "NYSE", region: "United States", name: "S&P 500" },
  { id: "NDX", ex: "NASDAQ", region: "United States", name: "NASDAQ 100" },
  { id: "FTSE", ex: "LSE", region: "United Kingdom", name: "FTSE 100" },
  { id: "N225", ex: "TSE", region: "Japan", name: "NIKKEI 225" },
];
const IDS = ORBIT.map((o) => o.id);
const N = ORBIT.length;
const STEP = (Math.PI * 2) / N;
const GATE = -Math.PI / 4;           // upper right: where a card hands off to the dial
const SPEED = (Math.PI * 2) / 72;   // one turn every 72 s: a new market roughly every 6 s
const MANUAL_HOLD = 14000;

const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const tone = (q?: QuoteItem) => (!q || q.change === null || q.change === 0 ? "flat" : q.change > 0 ? "up" : "down");

/* A wavering hand-drawn arc around the dial: radius modulated by two sines, smoothed with Catmull-Rom. */
function scriptArc(cx: number, cy: number, r: number, from: number, to: number, amp: number) {
  const pts: [number, number][] = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = from + (to - from) * t;
    const rr = r + amp * Math.sin(t * Math.PI * 5.2) * (0.35 + 0.65 * Math.sin(t * Math.PI)) + amp * 0.25 * Math.sin(t * 17);
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ------------------------------------------------------------------ centre dial */
function useHandoffCount(id: string, price: number | null | undefined) {
  const reduce = useReducedMotion();
  const [v, setV] = useState<number | null>(price ?? null);
  const last = useRef<{ id: string; p: number | null }>({ id: "", p: null });
  useEffect(() => {
    if (price === null || price === undefined) { setV(null); return; }
    const prev = last.current;
    const start = prev.id !== id ? price * 0.988 : prev.p ?? price;   // a new market counts up into its price; a tick glides
    last.current = { id, p: price };
    if (reduce || start === price) { setV(price); return; }
    let raf = 0; const t0 = performance.now(), dur = prev.id !== id ? 1000 : 600;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      setV(start + (price - start) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [id, price, reduce]);
  return v;
}

const DialSpark = memo(function DialSpark({ id, width, height }: { id: string; width: number; height: number }) {
  const { data } = useMarketFetch<BarsResponse>(`/market/bars?id=${encodeURIComponent(id)}&tf=1h&limit=48`, 300000);
  const reduce = useReducedMotion();
  const shape = useMemo(() => {
    const b = data?.id?.split("@")[0] === id ? data.bars : [];
    if (!b || b.length < 2) return null;
    const cs = b.map((x) => x.c), mn = Math.min(...cs), mx = Math.max(...cs), r = mx - mn || 1;
    const xy = cs.map((c, i) => [(i / (cs.length - 1)) * width, height - 3 - ((c - mn) / r) * (height - 6)]);
    return { d: xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" "), up: cs[cs.length - 1] >= cs[0], n: b.length, end: xy[xy.length - 1] };
  }, [data, id, width, height]);
  if (!shape) return <svg width={width} height={height} aria-hidden><line x1="0" x2={width} y1={height / 2} y2={height / 2} stroke="rgb(var(--line))" strokeDasharray="2 4" /></svg>;
  const col = shape.up ? "rgb(var(--up))" : "rgb(var(--down))";
  return (
    <svg width={width} height={height} role="img" aria-label={`Last ${shape.n} hourly closes, ${shape.up ? "up" : "down"} over the period`} className="overflow-visible">
      <motion.path key={`${id}-${shape.n}`} d={shape.d} fill="none" stroke={col} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1], delay: 0.15 }} />
      <motion.circle key={`${id}-dot`} cx={shape.end[0]} cy={shape.end[1]} r={2.6} fill="rgb(var(--brand))"
        initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.35, duration: 0.3 }} />
    </svg>
  );
});

function Dial({ node, size, compact }: { node: Node; size: number; compact?: boolean }) {
  const q = useQuote(node.id);
  const v = useHandoffCount(node.id, q?.price);
  const t = tone(q);
  const has = !!q && q.price !== null;
  const priceSize = Math.max(22, Math.min(40, size * 0.118));
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center text-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={node.id} className="flex flex-col items-center"
          initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
          transition={{ duration: 0.55, ease: EASE }}>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">{node.ex} · {node.region}</div>
          <div className="mt-1.5 font-display text-[15px] font-semibold tracking-[-0.01em] text-fg">{q?.short ?? node.name}</div>
          <div className="num mt-1 font-display font-semibold leading-none tracking-[-0.035em] text-fg" style={{ fontSize: priceSize }} aria-live="polite">
            {has && v !== null ? fmtPrice(v, q!.decimals) : q ? <span className="text-base font-normal text-subtle">No value from the source</span> : <span className="inline-block h-8 w-36 animate-pulse rounded-sm bg-raised" />}
          </div>
          {has && (
            <div className={cn("num mt-1.5 text-[13px] font-medium", t === "up" && "text-up", t === "down" && "text-down", t === "flat" && "text-muted")}>
              {fmtChange(q!.change, q!.decimals)} ({fmtPct(q!.change_pct)})
            </div>
          )}
          <div className="mt-2"><DialSpark id={node.id} width={compact ? Math.round(size * 0.5) : Math.round(size * 0.46)} height={compact ? 30 : 38} /></div>
          {q && (
            <div className="mt-2 flex flex-col items-center gap-1">
              <StatusBadge status={q.status} />
              {!compact && <div className="max-w-[16rem] truncate text-[10.5px] text-subtle" title={q.source ?? undefined}>{q.source ?? "Source unavailable"}</div>}
              {q.last_update ? <Ago ts={q.last_update} prefix="updated " className="text-[10.5px] text-subtle" /> : null}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ ring card */
const Card = memo(function Card({ node, active, onPick, setRef, small }: { node: Node; active: boolean; onPick: (id: string) => void; setRef: (el: HTMLButtonElement | null) => void; small?: boolean }) {
  const q = useQuote(node.id);
  const t = tone(q);
  return (
    <button ref={setRef} type="button" onClick={() => onPick(node.id)} aria-pressed={active}
      aria-label={`${node.name}${q?.change_pct !== null && q?.change_pct !== undefined ? `, ${fmtPct(q.change_pct)}` : ""}. Show in the dial`}
      className={cn("absolute left-0 top-0 flex flex-col items-center border px-2.5 py-1.5 text-center transition-[background-color,border-color,color,box-shadow] duration-300 will-change-transform",
        small ? "w-[92px]" : "w-[108px]",
        active ? "border-fg bg-fg text-bg shadow-[0_10px_30px_-14px_rgb(var(--shadow)/0.6)]" : "border-fg/15 bg-surface text-fg hover:border-fg/60")}>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[2px] origin-left bg-brand transition-transform duration-500", active ? "scale-x-100" : "scale-x-0")} />
      <span className={cn("font-mono text-[9px] uppercase tracking-[0.16em]", active ? "text-bg/60" : "text-subtle")}>{node.ex}</span>
      <span className="mt-0.5 whitespace-nowrap text-[12px] font-medium leading-tight">{q?.short ?? node.name}</span>
      <span className={cn("num text-[11px] leading-tight", t === "up" && (active ? "text-[rgb(110,214,160)]" : "text-up"), t === "down" && (active ? "text-[rgb(255,140,130)]" : "text-down"), t === "flat" && "opacity-70")}>
        {q ? (q.change_pct !== null ? fmtPct(q.change_pct) : "n/a") : "·"}
      </span>
    </button>
  );
});

/* ------------------------------------------------------------------ orbit */
export function MarketOrbit({ className }: { className?: string }) {
  useMarketSubscription(IDS);
  const reduce = useReducedMotion();
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < 600;
  const size = compact ? Math.min(width, 420) : Math.min(width || 640, 660);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const manualUntil = useRef(0);
  const hover = useRef(false);
  const visible = useRef(true);
  const angle = useRef(GATE - 0.12);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const conn = useRef<SVGPathElement | null>(null);
  const pulse = useRef<SVGCircleElement | null>(null);
  const gateEl = useRef<SVGGElement | null>(null);

  const cx = size / 2, cy = size / 2;
  const R = Math.round(compact ? size * 0.44 : size * 0.4);
  const dialR = Math.round(compact ? size * 0.335 : size * 0.245);

  const pick = useCallback((id: string) => {
    const i = IDS.indexOf(id);
    if (i < 0) return;
    manualUntil.current = performance.now() + MANUAL_HOLD;
    activeRef.current = i; setActive(i);
  }, []);

  useEffect(() => { if (!wrapRef.current) return; const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }); io.observe(wrapRef.current); return () => io.disconnect(); }, [wrapRef]);

  useEffect(() => {
    if (!size) return;
    let raf = 0, last = performance.now();
    const cardW = compact ? 0 : 108, cardH = compact ? 0 : 54;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const moving = !reduce && !hover.current && visible.current && document.visibilityState === "visible";
      if (moving) angle.current += dt * SPEED;
      // which card sits nearest the gate
      let best = 0, bestD = 9;
      for (let i = 0; i < N; i++) {
        const a = angle.current + i * STEP;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        const el = cards.current[i];
        if (el) el.style.transform = `translate3d(${(x - cardW / 2).toFixed(1)}px, ${(y - cardH / 2).toFixed(1)}px, 0)`;
        const dot = dots.current[i];
        if (dot) { dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1)); }
        const d = Math.abs(norm(a - GATE));
        if (d < bestD) { bestD = d; best = i; }
      }
      if (!reduce && now > manualUntil.current && best !== activeRef.current && bestD < STEP / 2) { activeRef.current = best; setActive(best); }
      // connector: from the active card's inner edge, sweeping into the dial
      const ai = activeRef.current, a = angle.current + ai * STEP;
      const inset = compact ? 7 : 36;
      const p = [cx + (R - inset) * Math.cos(a), cy + (R - inset) * Math.sin(a)];
      const ad = a + (compact ? 0.32 : 0.42);
      const q = [cx + (dialR + 2) * Math.cos(ad), cy + (dialR + 2) * Math.sin(ad)];
      const m1 = R - inset - (R - dialR) * 0.55, m2 = dialR + (R - dialR) * 0.35;
      const c1 = [cx + m1 * Math.cos(a + 0.02), cy + m1 * Math.sin(a + 0.02)];
      const c2 = [cx + m2 * Math.cos(ad - 0.04), cy + m2 * Math.sin(ad - 0.04)];
      if (conn.current) conn.current.setAttribute("d", `M${p[0].toFixed(1)},${p[1].toFixed(1)} C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`);
      if (pulse.current && !reduce) {
        const t = ((now / 1600) % 1), u = 1 - t;
        const bx = u * u * u * p[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * q[0];
        const by = u * u * u * p[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * q[1];
        pulse.current.setAttribute("cx", bx.toFixed(1)); pulse.current.setAttribute("cy", by.toFixed(1));
        pulse.current.setAttribute("opacity", String(Math.sin(t * Math.PI).toFixed(2)));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [size, R, dialR, cx, cy, compact, reduce]);

  useEffect(() => {
    if (!gateEl.current) return;
    gateEl.current.setAttribute("transform", `rotate(${(GATE * 180) / Math.PI} ${cx} ${cy})`);
  }, [cx, cy]);

  const arc = useMemo(() => (size ? scriptArc(cx, cy, dialR + (compact ? 9 : 16), Math.PI * 0.62, Math.PI * 1.32, compact ? 3.5 : 6) : ""), [size, cx, cy, dialR, compact]);
  const ticks = useMemo(() => Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2, long = i % 8 === 0, r1 = R + (compact ? 10 : 46), r2 = r1 + (long ? 9 : 4);
    const f = (n: number) => Math.round(n * 10) / 10;
    return { x1: f(cx + r1 * Math.cos(a)), y1: f(cy + r1 * Math.sin(a)), x2: f(cx + r2 * Math.cos(a)), y2: f(cy + r2 * Math.sin(a)), long };
  }), [R, cx, cy, compact]);

  const gateR = R + (compact ? 10 : 46);
  const gatePath = `M${(cx + gateR * Math.cos(-0.11)).toFixed(1)},${(cy + gateR * Math.sin(-0.11)).toFixed(1)} A ${gateR.toFixed(1)} ${gateR.toFixed(1)} 0 0 1 ${(cx + gateR * Math.cos(0.11)).toFixed(1)},${(cy + gateR * Math.sin(0.11)).toFixed(1)}`;
  const node = ORBIT[active];

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)}>
      {size > 0 && (
        <div className="relative mx-auto select-none" style={{ width: size, height: size }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") hover.current = true; }} onPointerLeave={() => { hover.current = false; }}>
          <svg width={size} height={size} className="absolute inset-0 overflow-visible" aria-hidden>
            {/* fine rings and dial ticks */}
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgb(var(--fg) / 0.12)" />
            <circle cx={cx} cy={cy} r={(R + dialR) / 2} fill="none" stroke="rgb(var(--fg) / 0.07)" strokeDasharray="1 6" />
            {ticks.map((t, i) => <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={`rgb(var(--fg) / ${t.long ? 0.3 : 0.14})`} />)}
            {/* the gate: a short orange arc and a notch where cards hand off */}
            <g ref={gateEl}>
              <path d={gatePath} fill="none" stroke="rgb(var(--brand))" strokeWidth={compact ? 2.5 : 3.5} strokeLinecap="round" />
              <circle cx={Math.round(cx + gateR + (compact ? 0 : 14))} cy={cy} r={compact ? 2.5 : 3.5} fill="rgb(var(--brand))" />
              {!compact && <text x={Math.round(cx + gateR + 24)} y={cy + 3.5} className="fill-subtle font-mono text-[9px] uppercase tracking-[0.18em]">Focus</text>}
            </g>
            {/* hand-drawn orange wave around the dial */}
            <motion.path d={arc} fill="none" stroke="rgb(var(--brand))" strokeWidth={compact ? 2 : 2.6} strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: [0.65, 0, 0.35, 1], delay: 0.6 }} />
            {/* connector + travelling pulse */}
            <path key={`c-${active}`} ref={conn} pathLength={1} className={reduce ? undefined : "tw-connector"} fill="none" stroke="rgb(var(--brand))" strokeWidth={compact ? 1.8 : 2.2} strokeLinecap="round" />
            <circle ref={pulse} r={compact ? 2.4 : 3.2} fill="rgb(var(--brand))" opacity={0} />
            {compact && ORBIT.map((o, i) => <OrbitDot key={o.id} id={o.id} active={i === active} setRef={(el) => { dots.current[i] = el; }} onPick={pick} />)}
          </svg>
          {/* centre dial */}
          <div className="absolute rounded-full border border-fg/15 bg-surface shadow-[0_30px_80px_-40px_rgb(var(--shadow)/0.55)]"
            style={{ left: cx - dialR, top: cy - dialR, width: dialR * 2, height: dialR * 2 }}>
            <div className="absolute inset-[6px] rounded-full border border-fg/[0.06]" aria-hidden />
            <Dial node={node} size={dialR * 2} compact={compact} />
          </div>
          {!compact && ORBIT.map((o, i) => <Card key={o.id} node={o} active={i === active} onPick={pick} setRef={(el) => { cards.current[i] = el; }} />)}
        </div>
      )}
      {compact && (
        <div className="mx-auto mt-5 grid max-w-[420px] grid-cols-3 gap-px border border-line bg-line">
          {ORBIT.map((o, i) => <Chip key={o.id} node={o} active={i === active} onPick={pick} />)}
        </div>
      )}
      {!size && <div style={{ height: 420 }} aria-hidden />}
    </div>
  );
}

const OrbitDot = memo(function OrbitDot({ id, active, setRef, onPick }: { id: string; active: boolean; setRef: (el: SVGCircleElement | null) => void; onPick: (id: string) => void }) {
  const q = useQuote(id);
  const t = tone(q);
  return <circle ref={setRef} r={active ? 6 : 4} onClick={() => onPick(id)} className="cursor-pointer transition-[r] duration-300"
    fill={active ? "rgb(var(--brand))" : t === "up" ? "rgb(var(--up))" : t === "down" ? "rgb(var(--down))" : "rgb(var(--subtle))"}
    stroke="rgb(var(--bg))" strokeWidth={2} />;
});

const Chip = memo(function Chip({ node, active, onPick }: { node: Node; active: boolean; onPick: (id: string) => void }) {
  const q = useQuote(node.id);
  const t = tone(q);
  return (
    <button type="button" onClick={() => onPick(node.id)} aria-pressed={active}
      className={cn("relative flex flex-col items-start px-2.5 py-2 text-left transition-colors", active ? "bg-fg text-bg" : "bg-surface text-fg")}>
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[2px] bg-brand transition-opacity", active ? "opacity-100" : "opacity-0")} />
      <span className={cn("font-mono text-[8.5px] uppercase tracking-[0.14em]", active ? "text-bg/60" : "text-subtle")}>{node.ex}</span>
      <span className="whitespace-nowrap text-[11.5px] font-medium">{q?.short ?? node.name}</span>
      <span className={cn("num text-[11px]", t === "up" && (active ? "text-[rgb(110,214,160)]" : "text-up"), t === "down" && (active ? "text-[rgb(255,140,130)]" : "text-down"))}>{q?.change_pct !== null && q?.change_pct !== undefined ? fmtPct(q.change_pct) : "·"}</span>
    </button>
  );
});
