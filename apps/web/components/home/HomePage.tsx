"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { Hero } from "@/components/home/Hero";
import { SectionHead } from "@/components/home/Kinetic";
import { FinalCta, Insights, PlatformIntro, Section, WhyTradingWave, Workflow } from "@/components/home/Sections";
import { MarketTicker, TickerLegend } from "@/components/market/Ticker";
import { MarketsInMotion } from "@/components/market/MarketsInMotion";
import { GlobalOverview } from "@/components/market/Overview";
import { MoversScanner } from "@/components/market/Movers";
import { NewsGrid } from "@/components/market/News";
import { EconomicCalendar } from "@/components/market/EconomicCalendar";
import { ConnectionNotice } from "@/components/market/Status";
import { Lazy } from "@/components/site/Lazy";

export function HomePage() {
  const [chartId, setChartId] = useState<string | undefined>(undefined);
  const [chartKey, setChartKey] = useState(0);
  const openChart = (id: string) => {
    setChartId(id); setChartKey((k) => k + 1);
    document.getElementById("markets-in-motion")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <>
      <SiteHeader />
      <main id="main">
        <MarketTicker />
        <Hero />
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3"><TickerLegend /><ConnectionNotice className="!py-1.5" /></div>

        <Section id="markets-in-motion">
          <SectionHead n={1} total={8} eyebrow="Chart" title="Candles for anything on the board."
            sub="NIFTY 50, SENSEX, every NIFTY 50 stock, global indices, futures, FX and crypto, with the source named under the chart. Layer volume, EMA, SMA, VWAP, Bollinger Bands, Supertrend, RSI or MACD." />
          <div className="mt-10"><MarketsInMotion key={chartKey} defaultId={chartId} /></div>
        </Section>

        <Section id="overview">
          <SectionHead n={2} total={8} eyebrow="Overview" title="The world, region by region." accent="Sessions in local time."
            sub="Indices, currencies and crypto grouped by where they trade. Select any instrument to load it in the chart above."
            action={<Link href="/markets" className="btn-ghost h-10 shrink-0 px-4">Markets dashboard <ArrowRight size={14} /></Link>} />
          <div className="mt-10"><Lazy minHeight={900}><GlobalOverview onPick={openChart} /></Lazy></div>
        </Section>

        <Section id="movers">
          <SectionHead n={3} total={8} eyebrow="Movers" title="Who moved the NIFTY today." sub="Gainers, losers and most active, computed from delayed quotes for all fifty constituents. Crypto movers come from live exchange data. Select a symbol to chart it." />
          <div className="mt-10"><Lazy minHeight={520}><MoversScanner onPick={openChart} /></Lazy></div>
        </Section>

        <Section id="news">
          <SectionHead n={4} total={8} eyebrow="News" title="Headlines, with the link." accent="Never the article."
            sub="Economic Times, Mint, Business Standard, BusinessLine and Google News, deduplicated. Each headline opens on the publisher's site."
            action={<Link href="/news" className="btn-ghost h-10 shrink-0 px-4">All news <ArrowRight size={14} /></Link>} />
          <div className="mt-10"><Lazy minHeight={600}><NewsGrid limit={6} /></Lazy></div>
        </Section>

        <Section id="calendar">
          <SectionHead n={5} total={8} eyebrow="Economic calendar" title="The week's rate calls and releases." sub="Central-bank decisions, inflation, GDP, jobs and PMI with previous, forecast and actual values. Times in IST."
            action={<Link href="/calendar" className="btn-ghost h-10 shrink-0 px-4">Full calendar <ArrowRight size={14} /></Link>} />
          <div className="mt-10"><Lazy minHeight={420}><EconomicCalendar compact /></Lazy></div>
        </Section>

        <Workflow />
        <Lazy minHeight={700}><Insights /></Lazy>
        <PlatformIntro />
        <WhyTradingWave />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
