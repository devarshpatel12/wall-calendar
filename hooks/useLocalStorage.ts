import { useCallback, useEffect } from 'react';
import { useCalendarStore } from '@/store/useCalendarStore';

export function useLocalStorage() {
  // Theme init: synced from localStorage on mount
  const theme = useCalendarStore((s) => s.theme);
  const setTheme = useCalendarStore((s) => s.setTheme);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('wall-calendar-theme') as 'light' | 'dark' | 'system' | null;
    if (stored) {
      setTheme(stored);
    } else {
      setTheme('system');
    }
  }, [setTheme]);

  return { theme, setTheme };
}
