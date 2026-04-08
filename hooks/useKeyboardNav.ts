import { useEffect } from 'react';
import { useCalendarStore } from '@/store/useCalendarStore';

export function useKeyboardNav() {
  const goToNextMonth = useCalendarStore((s) => s.goToNextMonth);
  const goToPrevMonth = useCalendarStore((s) => s.goToPrevMonth);
  const goToToday = useCalendarStore((s) => s.goToToday);
  const clearRange = useCalendarStore((s) => s.clearRange);
  const closeNotesPanel = useCalendarStore((s) => s.closeNotesPanel);
  const toggleTheme = useCalendarStore((s) => s.toggleTheme);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowRight':
          if (e.altKey || e.metaKey) { e.preventDefault(); goToNextMonth(); }
          break;
        case 'ArrowLeft':
          if (e.altKey || e.metaKey) { e.preventDefault(); goToPrevMonth(); }
          break;
        case 't':
        case 'T':
          if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); goToToday(); }
          break;
        case 'Escape':
          clearRange();
          closeNotesPanel();
          break;
        case 'd':
        case 'D':
          if (e.metaKey || e.altKey) { e.preventDefault(); toggleTheme(); }
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goToNextMonth, goToPrevMonth, goToToday, clearRange, closeNotesPanel, toggleTheme]);
}
