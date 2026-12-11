"use client";
/* Type motion for TradingWave headlines. Every effect is CSS/SVG transform or opacity work (compositor-friendly)
   and collapses to the final state under prefers-reduced-motion. */
import { Children, Fragment, isValidElement, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;
/* fg -> brand, so the fade works on cream and on ink */
const mix = (t: number) => `color-mix(in srgb, rgb(var(--brand)) ${Math.round(t * 100)}%, rgb(var(--fg)))`;

/** Masked line reveal: each child line slides up from behind its own mask. */
export function Lines({ children, className, delay = 0, as: Tag = "span" }: { children: React.ReactNode; className?: string; delay?: number; as?: "span" | "div" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const lines = Children.toArray(children);
  return (
    <span ref={ref} className={cn("block", className)}>
      {lines.map((l, i) => (
        <Tag key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span className="block will-change-transform" initial={reduce ? false : { y: "105%" }} animate={inView || reduce ? { y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.09 }}>{l}</motion.span>
        </Tag>
      ))}
    </span>
  );
}

/** Letters that fade ink -> orange across the word (direction "in") or orange -> ink ("out"), revealed one by one. */
export function GradientWord({ text, dir = "in", className, delay = 0, from = 0, to = 1 }: { text: string; dir?: "in" | "out"; className?: string; delay?: number; from?: number; to?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const chars = [...text];
  return (
    <span ref={ref} className={cn("inline-block whitespace-nowrap", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => {
        const t = chars.length === 1 ? 1 : i / (chars.length - 1);
        const k = from + (to - from) * (dir === "in" ? t : 1 - t);
        return (
          <motion.span key={i} aria-hidden className="inline-block" style={{ color: mix(k) }}
            initial={reduce ? false : { opacity: 0, y: "0.35em", filter: "blur(6px)" }}
            animate={inView || reduce ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
            transition={{ duration: 0.7, ease: EASE, delay: delay + i * 0.035 }}>{c === " " ? "\u00a0" : c}</motion.span>
        );
      })}
    </span>
  );
}

/* Hand-drawn strokes, drawn once with a pen (cubic paths in a 0..100 x 0..40 box, stretched to the word). */
const STROKES = {
  /* a quick cross-out scribble with a loop, for words we want to strike */
  strike: "M2 24 C 12 20, 22 27, 32 21 S 48 14, 56 22 C 60 27, 52 31, 50 25 C 48 18, 62 14, 74 19 S 90 25, 98 15",
  /* an underline that rises like a price wave */
  under: "M2 32 C 14 34, 20 26, 30 30 S 44 38, 54 31 S 70 20, 80 26 S 92 30, 98 22",
  /* a loose ring around the word */
  ring: "M60 4 C 30 2, 4 8, 3 20 C 2 33, 34 38, 62 36 C 88 34, 99 27, 97 17 C 95 7, 70 3, 44 6",
} as const;

export function Scribble({ children, kind = "under", className, delay = 0.5, width = 7, color = "rgb(var(--brand))" }: { children: React.ReactNode; kind?: keyof typeof STROKES; className?: string; delay?: number; width?: number; color?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  return (
    <span ref={ref} className={cn("relative inline-block", className)}>
      {children}
      <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none"
        className={cn("pointer-events-none absolute left-[-4%] w-[108%] overflow-visible",
          kind === "strike" ? "top-[10%] h-[62%]" : kind === "ring" ? "-top-[12%] h-[124%] left-[-8%] w-[116%]" : "top-[62%] h-[50%]")}>
        <motion.path d={STROKES[kind]} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }} animate={inView || reduce ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay }} />
      </svg>
    </span>
  );
}

/** Fade-and-rise for blocks as they enter the viewport. */
export function Reveal({ children, className, delay = 0, y = 18 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}>{children}</motion.div>
  );
}

/** Staggered children reveal (one level). */
export function Stagger({ children, className, step = 0.06 }: { children: React.ReactNode; className?: string; step?: number }) {
  const reduce = useReducedMotion();
  return (
    <div className={className}>
      {Children.map(children, (c, i) => isValidElement(c) ? (
        <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.7, ease: EASE, delay: i * step }}>{c}</motion.div>
      ) : <Fragment>{c}</Fragment>)}
    </div>
  );
}

/** Text that drifts horizontally with scroll: a subtle kinetic line for big display words. */
export function Drift({ children, className, distance = 80 }: { children: React.ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [distance, -distance]), { stiffness: 80, damping: 24, mass: 0.4 });
  return <div ref={ref} className={cn("overflow-hidden", className)}><motion.div style={reduce ? undefined : { x }} className="will-change-transform">{children}</motion.div></div>;
}

/** Count a number up from its previous value; formats with the caller's formatter. */
export function useCountUp(target: number | null | undefined, duration = 900) {
  const reduce = useReducedMotion();
  const [v, setV] = useState<number | null>(target ?? null);
  const prev = useRef<number | null>(null);
  useEffect(() => {
    if (target === null || target === undefined) { setV(null); return; }
    const start = prev.current;
    prev.current = target;
    if (reduce || start === null || start === target) { setV(target); return; }
    let raf = 0; const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / duration), e = 1 - Math.pow(1 - k, 3);
      setV(start + (target - start) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduce]);
  return v;
}
