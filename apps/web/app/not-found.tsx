import Link from "next/link";
import { Scribble } from "@/components/motion/Text";
export default function NotFound() {
  return (
    <main id="main" className="grid min-h-screen place-items-center px-6">
      <div className="max-w-xl">
        <div className="eyebrow flex items-center gap-3"><span className="h-2 w-2 bg-brand" aria-hidden />Error 404</div>
        <h1 className="mt-5 font-display text-[clamp(2.75rem,7vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.045em]">This page drifted <Scribble kind="under" delay={0.4}><span>off the chart.</span></Scribble></h1>
        <p className="mt-6 text-muted">The link may be old, or the page has moved. Markets, tools and articles are all one click from home.</p>
        <Link href="/" className="btn-primary mt-8 h-12 px-6">Back to TradingWave</Link>
      </div>
    </main>
  );
}
