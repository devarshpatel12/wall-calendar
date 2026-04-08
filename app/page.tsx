'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarContainer } from '@/components/CalendarContainer';
import { NotesPanel } from '@/components/NotesPanel';
import { HeroImagePanel } from '@/components/HeroImagePanel';
import { ThemeToggle } from '@/components/ThemeToggle';
import { RangeInfoBar } from '@/components/RangeInfoBar';
import { CalendarSkeleton, HeroSkeleton } from '@/components/Skeleton';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useKeyboardNav } from '@/hooks/useKeyboardNav';
import { useCalendarStore } from '@/store/useCalendarStore';

// Seasonal accent hue shift — the calendar palette softly evolves month by month
const SEASONAL_ACCENTS: Record<number, string> = {
  1:  '210 55% 48%',  // January   — winter steel-blue
  2:  '250 45% 56%',  // February  — soft violet
  3:  '145 42% 42%',  // March     — spring green
  4:  '110 38% 44%',  // April     — fresh lime
  5:   '42 72% 44%',  // May       — golden pollen
  6:   '30 82% 50%',  // June      — warm amber
  7:   '16 88% 50%',  // July      — terracotta (home base)
  8:   '20 78% 48%',  // August    — coral
  9:   '26 68% 44%',  // September — burnt sienna
  10:  '24 58% 40%',  // October   — autumn russet
  11: '350 46% 42%',  // November  — burgundy
  12: '148 38% 36%',  // December  — evergreen
};

function BindingHoles() {
  const holes = Array.from({ length: 13 });
  return (
    <div
      className="relative flex items-center justify-around px-8 h-7 shrink-0"
      style={{ background: 'linear-gradient(180deg, hsl(var(--surface-2)) 0%, hsl(var(--paper-edge)) 100%)' }}
      aria-hidden
    >
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-black/[0.07]" />
      {holes.map((_, i) => (
        <div
          key={i}
          className="relative w-4 h-4 rounded-full z-10"
          style={{
            background: 'radial-gradient(circle at 35% 35%, hsl(var(--surface-0)) 30%, hsl(var(--surface-2)) 100%)',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.18), 0 1px 0 rgba(255,255,255,0.5)',
          }}
        />
      ))}
    </div>
  );
}

function HolidayLegend() {
  return (
    <div className="flex items-center gap-3 text-[11px] text-ink-faint select-none flex-wrap">
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" /> Public Holiday
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" /> Event
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: 'hsl(var(--accent))' }} /> Note
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ boxShadow: '0 0 0 2px hsl(var(--accent))' }} /> Today
      </span>
    </div>
  );
}

export default function CalendarPage() {
  const [mounted, setMounted] = useState(false);
  useLocalStorage();
  useKeyboardNav();

  const rangeStart = useCalendarStore((s) => s.range.start);
  const currentMonth = useCalendarStore((s) => s.currentMonth);

  // Seasonal palette: shift the CSS accent variable when the month changes
  useEffect(() => {
    const month = parseInt(currentMonth.split('-')[1], 10);
    const accent = SEASONAL_ACCENTS[month] ?? '16 88% 50%';
    document.documentElement.style.setProperty('--accent', accent);
  }, [currentMonth]);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(var(--surface-1))' }}>
        <div className="w-full max-w-[480px] md:max-w-[860px]">
          <HeroSkeleton />
          <CalendarSkeleton />
        </div>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen min-h-[100dvh] flex items-start md:items-center justify-center py-6 md:py-10 px-4 sm:px-6"
      style={{ background: 'hsl(var(--surface-1))' }}
    >
      {/* Ambient background blobs — colour follows seasonal accent */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div
          className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, hsl(var(--accent)) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle, hsl(var(--accent)) 0%, transparent 70%)' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[480px] md:max-w-[860px]"
      >
        {/* Wall-mount pin (decorative) */}
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-3 h-3 rounded-full"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #c0b090 20%, #7a6040 70%, #4a3820 100%)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.40), inset 0 1px 1px rgba(255,255,255,0.35)',
          }}
          aria-hidden
        />

        {/* ── Calendar Card ── */}
        <div
          className="relative rounded-2xl overflow-hidden shadow-calendar"
          style={{ background: 'hsl(var(--paper))' }}
        >
          {/* Spiral binding strip — spans FULL width across both columns */}
          <BindingHoles />

          {/* Two columns on md+, stacked on mobile */}
          <div className="flex flex-col md:flex-row">

            {/* ── LEFT / TOP: Hero Image ── */}
            {/* Mobile: 3:2 landscape aspect. Desktop: stretches to match right column height */}
            <div className="relative w-full aspect-[3/2] md:aspect-auto md:w-[38%] shrink-0 overflow-hidden">
              <HeroImagePanel />
            </div>

            {/* Hairline paper-edge divider (desktop only) */}
            <div
              className="hidden md:block w-px shrink-0 self-stretch"
              style={{ background: 'hsl(var(--paper-edge) / 0.7)' }}
            />

            {/* ── RIGHT / BOTTOM: Calendar + Notes ── */}
            <div className="flex-1 flex flex-col paper-texture px-5 pb-5 pt-4 min-w-0">
              <CalendarContainer />

              {/* Range info bar — only when a selection exists */}
              <AnimatePresence>
                {rangeStart && <RangeInfoBar />}
              </AnimatePresence>

              {/* Notes panel — inline, self-animating height */}
              <NotesPanel />

              {/* Footer: legend + theme toggle */}
              <div className="mt-auto pt-3 border-t border-black/[0.05] flex items-center justify-between flex-wrap gap-2">
                <HolidayLegend />
                <ThemeToggle />
              </div>
            </div>

          </div>
        </div>

        {/* Keyboard hint bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 hidden md:flex items-center justify-center gap-3 text-[10px] text-ink-faint/50 select-none flex-wrap"
        >
          <span><kbd className="font-mono px-1 rounded bg-black/[0.06]">⌥←→</kbd> month</span>
          <span className="opacity-30">·</span>
          <span><kbd className="font-mono px-1 rounded bg-black/[0.06]">T</kbd> today</span>
          <span className="opacity-30">·</span>
          <span><kbd className="font-mono px-1 rounded bg-black/[0.06]">Esc</kbd> clear</span>
          <span className="opacity-30">·</span>
          <span><kbd className="font-mono px-1 rounded bg-black/[0.06]">dbl-click</kbd> notes</span>
        </motion.div>
      </motion.div>
    </main>
  );
}

