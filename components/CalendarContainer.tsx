'use client';

import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCalendar } from '@/hooks/useCalendar';
import { useCalendarStore } from '@/store/useCalendarStore';
import { useGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { CalendarGrid } from './CalendarGrid';
import { WEEKDAY_LABELS } from '@/utils/dateHelpers';

const spring = { type: 'spring' as const, stiffness: 280, damping: 32 };
// Subtle 3D page-turn effect when navigating months
const slideVariants = {
  enterForward:  { opacity: 0, x: 48, rotateY:  8, scale: 0.97 },
  enterBackward: { opacity: 0, x: -48, rotateY: -8, scale: 0.97 },
  center:        { opacity: 1, x: 0, rotateY: 0, scale: 1 },
  exitForward:   { opacity: 0, x: -48, rotateY: -8, scale: 0.97 },
  exitBackward:  { opacity: 0, x: 48, rotateY:  8, scale: 0.97 },
};

export function CalendarContainer() {
  const { currentMonth, monthLabel, grid, goToNextMonth, goToPrevMonth, goToToday, transitionDirection } = useCalendar();
  const today = useCalendarStore((s) => s.today);

  // Fetch Indian public holidays from Google Calendar API, falls back to static data if unavailable
  useGoogleCalendar();

  return (
    <div className="flex flex-col h-full select-none">
      {/* ── Header ── */}
      <CalendarHeader
        monthLabel={monthLabel}
        onPrev={goToPrevMonth}
        onNext={goToNextMonth}
        onToday={goToToday}
        currentMonth={currentMonth}
        today={today}
      />

      {/* ── Weekday Labels ── */}
      <div
        className="grid grid-cols-7 mb-1"
        style={{ borderBottom: '1px solid var(--rule-line)' }}
      >
        {WEEKDAY_LABELS.map((day, i) => (
          <div
            key={day}
            className="text-center pb-2 text-[10px] font-semibold tracking-widest uppercase"
            style={{
              color:
                i === 0 || i === 6
                  ? 'hsl(var(--accent) / 0.75)'
                  : 'hsl(var(--ink-faint))',
            }}
          >
            {day[0]}
          </div>
        ))}
      </div>

      {/* ── Animated Grid — perspective gives the page-flip depth ── */}
      <div className="flex-1 overflow-hidden relative" style={{ perspective: '900px' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentMonth}
            variants={slideVariants}
            initial={transitionDirection === 'forward' ? 'enterForward' : 'enterBackward'}
            animate="center"
            exit={transitionDirection === 'forward' ? 'exitForward' : 'exitBackward'}
            transition={spring}
            className="w-full h-full"
          >
            <CalendarGrid grid={grid} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Sub-component: Header ──

interface CalendarHeaderProps {
  monthLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  currentMonth: string;
  today: string;
}

function CalendarHeader({ monthLabel, onPrev, onNext, onToday, currentMonth, today }: CalendarHeaderProps) {
  const isCurrentMonth = today.startsWith(currentMonth);
  // Split e.g. "April 2026" into month and year
  const parts = monthLabel.split(' ');
  const dispMonth = parts[0];
  const dispYear = parts[1] ?? '';

  return (
    <div className="flex items-center justify-between mb-4 px-1">
      {/* Month — editorial serif, Year — small mono-weight */}
      <div className="flex items-baseline gap-2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={dispMonth}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-semibold text-ink select-none"
            style={{ fontSize: 22, lineHeight: 1.1 }}
          >
            {dispMonth}
          </motion.span>
        </AnimatePresence>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={dispYear}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="text-ink-faint font-sans font-medium tracking-wider select-none"
            style={{ fontSize: 13 }}
          >
            {dispYear}
          </motion.span>
        </AnimatePresence>
        {!isCurrentMonth && (
          <motion.button
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToday}
            className="ml-1 text-[11px] font-medium text-accent px-2 py-0.5 rounded-full"
            style={{ border: '1px solid hsl(var(--accent) / 0.35)', background: 'hsl(var(--accent) / 0.06)' }}
          >
            Today
          </motion.button>
        )}
      </div>

      {/* Nav Buttons */}
      <div className="flex items-center gap-0.5">
        <NavButton direction="prev" onClick={onPrev} label="Previous month" />
        <NavButton direction="next" onClick={onNext} label="Next month" />
      </div>
    </div>
  );
}

function NavButton({ direction, onClick, label }: {
  direction: 'prev' | 'next';
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      aria-label={label}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-ink-faint hover:text-ink transition-colors focus-visible:ring-2 focus-visible:ring-accent/50"
      style={{ background: 'transparent' }}
    >
      {direction === 'prev' ? (
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      ) : (
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </motion.button>
  );
}
