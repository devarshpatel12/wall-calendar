'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCalendarStore } from '@/store/useCalendarStore';
import { formatDisplayDateShort, formatRangeLabel, getRangeDays } from '@/utils/dateHelpers';

export function RangeInfoBar() {
  const range = useCalendarStore((s) => s.range);
  const clearRange = useCalendarStore((s) => s.clearRange);
  const openNotesForDate = useCalendarStore((s) => s.openNotesForDate);

  const hasRange = range.start && range.end;
  const isSelecting = range.selecting;

  return (
    <AnimatePresence>
      {(hasRange || isSelecting) && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="glass rounded-2xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            {/* Pill icon */}
            <span className="w-7 h-7 flex items-center justify-center rounded-xl bg-accent/10">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="hsl(var(--accent))" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
              </svg>
            </span>

            <div>
              {isSelecting && !hasRange ? (
                <p className="text-xs text-ink-muted">
                  <span className="font-medium text-ink">
                    {range.start ? formatDisplayDateShort(range.start) : '—'}
                  </span>
                  {' '}→{' '}
                  <span className="text-ink-faint">
                    {range.hoverDate ? formatDisplayDateShort(range.hoverDate) : 'pick end date'}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-ink-muted">
                  <span className="font-medium text-ink">
                    {range.start && range.end ? formatRangeLabel(range.start, range.end) : ''}
                  </span>
                </p>
              )}
              {hasRange && range.start && range.end && (
                <p className="text-[10px] text-ink-faint mt-0.5">
                  {getRangeDays(range.start, range.end)} day{getRangeDays(range.start, range.end) !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasRange && range.start && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openNotesForDate(range.start!)}
                className="text-xs font-medium text-accent hover:text-accent/80 px-2.5 py-1.5 rounded-lg bg-accent/10 hover:bg-accent/15 transition-colors"
              >
                Add Note
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={clearRange}
              aria-label="Clear selection"
              className="w-6 h-6 flex items-center justify-center rounded-lg text-ink-faint hover:text-ink hover:bg-surface-2 transition-colors"
            >
              <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
