"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { GradientWord, Lines, Scribble, EASE } from "@/components/motion/Text";
import { Magnetic } from "@/components/motion/Magnetic";
import { MarketOrbit } from "./MarketOrbit";

const FACTS: [string, string, string][] = [
  ["01", "Indian markets", "NIFTY, SENSEX and all fifty NIFTY 50 stocks, delayed, each with its source and update time"],
  ["02", "Crypto", "BTC, ETH, SOL and XRP streamed from Coinbase, with Kraken as the fallback"],
  ["03", "Backtesting", "Rules replayed on real historical bars with Indian charges and slippage"],
  ["04", "Paper trading", "Virtual money at delayed market prices. Orders never reach a broker"],
  ["05", "Live orders", "Locked until SEBI review and broker approval. Angel One links read-only"],
];

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-12 pb-14 pt-12 md:pt-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,660px)] xl:items-center xl:gap-10 xl:pb-20 xl:pt-16">
        <div className="relative z-10 max-w-[44rem]">
          <motion.div className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 leading-relaxed" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <span className="h-2 w-2 shrink-0 bg-brand" aria-hidden /><span>NSE · BSE · global markets</span><span className="hidden sm:inline">· the source on every price</span>
          </motion.div>
          <h1 className="mt-6 font-display text-[clamp(2.9rem,5.9vw,5.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-fg">
            <Lines delay={0.1}>
              <span>Trade the <GradientWord text="plan," from={0} to={0.92} delay={0.45} /></span>
              <span>not the <Scribble kind="strike" delay={1.15} width={9}><span className="text-fg/35">noise.</span></Scribble></span>
            </Lines>
          </h1>
          <motion.p className="mt-7 max-w-[34rem] text-[1.0625rem] leading-relaxed text-muted" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.55 }}>
            Follow Indian and world markets on real, delayed data with the source and time beside every number. Test a rule on years of actual bars, rehearse it with paper money, and ask WaveAI what moved.
          </motion.p>
          <motion.div className="mt-8 flex flex-wrap items-center gap-3" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}>
            <Magnetic><Link href="/markets" className="btn-primary group h-12 px-6 text-[14px]">Open the markets <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" /></Link></Magnetic>
            <Magnetic><Link href="/app/backtest" className="btn-ghost h-12 px-6 text-[14px]">Run a backtest</Link></Magnetic>
          </motion.div>
          <motion.dl className="mt-12 border-t border-fg/80 text-[13px]" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }}>
            {FACTS.map(([n, k, v]) => (
              <div key={k} className="grid grid-cols-[2.25rem_1fr] items-baseline gap-x-2 gap-y-0.5 border-b border-line py-2.5 sm:grid-cols-[2.5rem_9rem_1fr]">
                <span className="font-mono text-[10.5px] text-subtle">{n}</span>
                <dt className="font-medium text-fg">{k}</dt>
                <dd className="col-start-2 text-muted sm:col-start-auto">{v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
        <motion.div className="relative" initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}>
          <MarketOrbit />
          <p className="mx-auto mt-4 max-w-md text-center text-[11.5px] leading-relaxed text-subtle">
            Twelve markets, real quotes. Hover to pause, select one to hold it in the dial. Status, source and update time sit under every price.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
