"use client";
import { motion } from "framer-motion";
import { Logo, Wordmark } from "@/components/Logo";
import { Lines } from "@/components/motion/Text";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ApiBanner } from "@/components/ApiBanner";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ApiBanner />
      <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col px-6 py-6 md:px-12">
          <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
          <main id="main" className="flex flex-1 items-center justify-center py-10">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-sm">
              <h1 className="font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.035em]"><Lines>{[title]}</Lines></h1>
              {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
              <div className="mt-8">{children}</div>
              {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
            </motion.div>
          </main>
          <p className="text-xs text-subtle">Live trading is subject to SEBI regulations and broker approval.</p>
        </div>
        <aside className="ink-zone relative hidden overflow-hidden border-l border-line lg:block">
          <div className="relative flex h-full flex-col justify-between p-12">
            <div className="max-w-[520px] text-fg"><Wordmark draw className="w-full" /></div>
            <blockquote className="max-w-md">
              <p className="eyebrow">With an account</p>
              <ol className="mt-5 border-t border-fg/60 text-sm text-muted">
                {["Save strategies as versions and backtest them on real historical bars", "Run them in a paper account with Indian charges", "Link Angel One read-only to see funds, positions and holdings", "Two-factor sign-in with any TOTP authenticator app"].map((t, i) => (
                  <li key={t} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-3"><span className="font-mono text-[11px] text-subtle">{String(i + 1).padStart(2, "0")}</span>{t}</li>
                ))}
              </ol>
              <footer className="mt-6 text-xs text-subtle">Live order placement is locked pending SEBI review and broker approval.</footer>
            </blockquote>
          </div>
        </aside>
      </div>
    </div>
  );
}
