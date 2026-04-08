'use client';

import { memo, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import type { CalendarDay } from '@/utils/dateHelpers';
import { useDateRange } from '@/hooks/useDateRange';
import { useCalendarStore } from '@/store/useCalendarStore';
import { cn } from '@/utils/dateHelpers';

interface DateCellProps {
  day: CalendarDay;
}

export const DateCell = memo(function DateCell({ day }: DateCellProps) {
  const { handleDateClick, handleDateHover, isInRange, isRangeStart, isRangeEnd } = useDateRange();
  const getHolidayForDate = useCalendarStore((s) => s.getHolidayForDate);
  const getNotesForDate = useCalendarStore((s) => s.getNotesForDate);
  const openNotesForDate = useCalendarStore((s) => s.openNotesForDate);
  const range = useCalendarStore((s) => s.range);

  const holiday = getHolidayForDate(day.key);
  const notes = getNotesForDate(day.key);
  const hasNotes = notes.length > 0;

  const inRange = isInRange(day.key);
  const isStart = isRangeStart(day.key);
  const isEnd = isRangeEnd(day.key);
  const isSingleSelection = isStart && isEnd;
  const isOnlyStart = isStart && !range.end && !range.hoverDate;

  const handleClick = useCallback(() => {
    handleDateClick(day.key);
  }, [day.key, handleDateClick]);

  const handleMouseEnter = useCallback(() => {
    handleDateHover(day.key);
  }, [day.key, handleDateHover]);

  const handleMouseLeave = useCallback(() => {
    handleDateHover(null);
  }, [handleDateHover]);

  const handleDoubleClick = useCallback(() => {
    openNotesForDate(day.key);
  }, [day.key, openNotesForDate]);

  // Long-press to open notes on touch devices (500 ms)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleTouchStart = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      openNotesForDate(day.key);
    }, 500);
  }, [day.key, openNotesForDate]);
  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-start pt-0.5 pb-1',
        // Range background (middle cells)
        inRange && !isStart && !isEnd && 'bg-[var(--range-fill)]',
        inRange && isStart && !isSingleSelection && 'rounded-l-full',
        inRange && isEnd && !isSingleSelection && 'rounded-r-full',
      )}
      role="gridcell"
      aria-label={`${day.key}${holiday ? `, ${holiday.name}` : ''}${hasNotes ? `, ${notes.length} note(s)` : ''}`}
    >
      {/* Range highlight bar */}
      {inRange && !isStart && !isEnd && (
        <motion.div
          layoutId={`range-${day.key}`}
          className="absolute inset-y-1 inset-x-0 bg-accent/[0.08] dark:bg-accent/[0.12]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        />
      )}

      <motion.button
        title={holiday ? holiday.name : undefined}
        style={{ touchAction: 'manipulation' }}
        className={cn(
          'relative z-10 w-10 h-10 flex items-center justify-center rounded-full',
          'text-[13px] font-medium transition-colors duration-100',
          'focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none',
          // Out-of-month: ghosted
          !day.isCurrentMonth && 'text-ink-faint opacity-30',
          // Weekend tint (only current month, not selected)
          day.isCurrentMonth && day.isWeekend && !isStart && !isEnd && !day.isToday && 'text-accent/70',
          // Normal in-month
          day.isCurrentMonth && !day.isWeekend && !day.isToday && !isStart && !isEnd && 'text-ink hover:bg-black/[0.05]',
          // Non-weekend weekend hover
          day.isCurrentMonth && day.isWeekend && !isStart && !isEnd && !day.isToday && 'hover:bg-accent/[0.08]',
          // Today — light ring: accent border + accent text, no fill
          day.isToday && !isStart && !isEnd && 'font-bold text-accent ring-2 ring-accent ring-offset-1 bg-accent/[0.07]',
          // Range start/end
          (isStart || isEnd) && 'bg-accent text-white shadow-glow-sm font-semibold',
          isSingleSelection && 'ring-2 ring-accent/30',
          isOnlyStart && 'ring-2 ring-accent/40 animate-pulse',
        )}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onDoubleClick={handleDoubleClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchEnd}
        whileHover={{ scale: day.isCurrentMonth ? 1.12 : 1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        aria-pressed={isStart || isEnd}
        aria-selected={inRange}
      >
        <span className="leading-none">{day.dayOfMonth}</span>

        {/* Today: checkmark badge top-right */}
        {day.isToday && !isStart && !isEnd && (
          <span
            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-sm"
            style={{ background: 'hsl(var(--accent))' }}
            aria-hidden
          >
            <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
              <path d="M2 5.2L4 7.5L8 3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        )}

        {/* Indicator dots — shown when no holiday label fits */}
        {(hasNotes || (holiday && day.isToday)) && (
          <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5 items-center">
            {holiday && day.isToday && (
              <span
                className={cn(
                  'w-[3px] h-[3px] rounded-full',
                  holiday.type === 'major' ? 'bg-rose-400' : 'bg-amber-400',
                  (isStart || isEnd) && 'bg-white/80'
                )}
              />
            )}
            {hasNotes && (
              <span
                className={cn('w-[3px] h-[3px] rounded-full', (isStart || isEnd) ? 'bg-white/80' : 'bg-accent')}
              />
            )}
          </span>
        )}
      </motion.button>

      {/* Holiday name label — shown below the button for non-today days */}
      {holiday && !day.isToday && day.isCurrentMonth && (
        <span
          className={cn(
            'w-full text-center leading-tight select-none pointer-events-none px-0.5',
            holiday.type === 'major' ? 'text-rose-500 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400',
            (isStart || isEnd) ? 'text-white/80' : '',
          )}
          style={{ fontSize: 7, marginTop: 1 }}
          aria-hidden
        >
          {holiday.name}
        </span>
      )}
    </div>
  );
});
