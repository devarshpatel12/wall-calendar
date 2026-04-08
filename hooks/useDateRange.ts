import { useCallback } from 'react';
import { useCalendarStore } from '@/store/useCalendarStore';

export function useDateRange() {
  const range = useCalendarStore((s) => s.range);
  const startRangeSelection = useCalendarStore((s) => s.startRangeSelection);
  const updateRangeHover = useCalendarStore((s) => s.updateRangeHover);
  const completeRange = useCalendarStore((s) => s.completeRange);
  const clearRange = useCalendarStore((s) => s.clearRange);
  const isInRange = useCalendarStore((s) => s.isInRange);
  const isRangeStart = useCalendarStore((s) => s.isRangeStart);
  const isRangeEnd = useCalendarStore((s) => s.isRangeEnd);

  const handleDateClick = useCallback((dateKey: string) => {
    if (!range.selecting || !range.start) {
      // Start new selection
      startRangeSelection(dateKey);
    } else {
      // Complete the range
      completeRange(dateKey);
    }
  }, [range.selecting, range.start, startRangeSelection, completeRange]);

  const handleDateHover = useCallback((dateKey: string | null) => {
    updateRangeHover(dateKey);
  }, [updateRangeHover]);

  return {
    range,
    isInRange,
    isRangeStart,
    isRangeEnd,
    handleDateClick,
    handleDateHover,
    clearRange,
  };
}
