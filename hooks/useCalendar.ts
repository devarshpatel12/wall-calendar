import { useMemo } from 'react';
import { useCalendarStore } from '@/store/useCalendarStore';
import { buildCalendarGrid, formatMonthYear } from '@/utils/dateHelpers';

export function useCalendar() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const today = useCalendarStore((s) => s.today);
  const goToNextMonth = useCalendarStore((s) => s.goToNextMonth);
  const goToPrevMonth = useCalendarStore((s) => s.goToPrevMonth);
  const goToToday = useCalendarStore((s) => s.goToToday);
  const transitionDirection = useCalendarStore((s) => s.transitionDirection);
  const isTransitioning = useCalendarStore((s) => s.isTransitioning);

  const grid = useMemo(() => buildCalendarGrid(currentMonth), [currentMonth]);
  const monthLabel = useMemo(() => formatMonthYear(currentMonth), [currentMonth]);

  return {
    currentMonth,
    today,
    grid,
    monthLabel,
    goToNextMonth,
    goToPrevMonth,
    goToToday,
    transitionDirection,
    isTransitioning,
  };
}
