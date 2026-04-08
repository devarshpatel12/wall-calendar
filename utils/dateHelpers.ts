import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday as dateFnsIsToday,
  isWeekend,
  addMonths,
  subMonths,
  parseISO,
  differenceInDays,
} from 'date-fns';

// ===== Date Key Helpers =====

/** Format a Date to "yyyy-MM-dd" key */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Parse a "yyyy-MM-dd" key to Date */
export function fromDateKey(key: string): Date {
  return parseISO(key);
}

/** Parse "yyyy-MM" to a Date (first of month) */
export function fromMonthKey(key: string): Date {
  return parseISO(`${key}-01`);
}

// ===== Calendar Grid =====

export interface CalendarDay {
  date: Date;
  key: string;           // "yyyy-MM-dd"
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  dayOfMonth: number;
  dayIndex: number;      // 0‑6 (Sun‑Sat)
}

/** Build the 6-week (42-cell) grid for a given month key */
export function buildCalendarGrid(monthKey: string): CalendarDay[][] {
  const monthStart = fromMonthKey(monthKey);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });

  // Pad to exactly 42 cells (6 rows × 7 cols)
  while (allDays.length < 42) {
    const last = allDays[allDays.length - 1];
    allDays.push(new Date(last.getTime() + 86400000));
  }

  const days: CalendarDay[] = allDays.slice(0, 42).map((date) => ({
    date,
    key: toDateKey(date),
    isCurrentMonth: isSameMonth(date, monthStart),
    isToday: isSameDay(date, new Date()),
    isWeekend: isWeekend(date),
    dayOfMonth: date.getDate(),
    dayIndex: date.getDay(),
  }));

  // Split into weeks
  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < 42; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

// ===== Formatting =====

export function formatMonthYear(monthKey: string): string {
  return format(fromMonthKey(monthKey), 'MMMM yyyy');
}

export function formatMonthShort(monthKey: string): string {
  return format(fromMonthKey(monthKey), 'MMM yyyy');
}

export function formatDisplayDate(dateKey: string): string {
  return format(fromDateKey(dateKey), 'MMMM d, yyyy');
}

export function formatDisplayDateShort(dateKey: string): string {
  return format(fromDateKey(dateKey), 'MMM d');
}

export function formatDayName(date: Date, short = true): string {
  return format(date, short ? 'EEE' : 'EEEE');
}

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ===== Range Helpers =====

export function getRangeDays(startKey: string, endKey: string): number {
  try {
    return Math.abs(differenceInDays(fromDateKey(startKey), fromDateKey(endKey))) + 1;
  } catch {
    return 0;
  }
}

export function formatRangeLabel(startKey: string, endKey?: string | null): string {
  if (!endKey || startKey === endKey) {
    return formatDisplayDate(startKey);
  }
  const days = getRangeDays(startKey, endKey);
  return `${formatDisplayDateShort(startKey)} – ${formatDisplayDateShort(endKey)} (${days}d)`;
}

// ===== Misc =====

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
