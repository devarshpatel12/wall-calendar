'use client';

import { useCallback, memo } from 'react';
import { motion } from 'framer-motion';
import type { CalendarDay } from '@/utils/dateHelpers';
import { useDateRange } from '@/hooks/useDateRange';
import { DateCell } from './DateCell';

interface CalendarGridProps {
  grid: CalendarDay[][];
}

export const CalendarGrid = memo(function CalendarGrid({ grid }: CalendarGridProps) {
  return (
    <div className="grid grid-rows-6 h-full" role="grid" aria-label="Calendar grid">
      {grid.map((week, weekIndex) => (
        <div
          key={weekIndex}
          className="grid grid-cols-7 py-0.5 items-start"
          style={{ borderBottom: '1px solid var(--rule-line)' }}
          role="row"
        >
          {week.map((day) => (
            <DateCell key={day.key} day={day} />
          ))}
        </div>
      ))}
    </div>
  );
});
