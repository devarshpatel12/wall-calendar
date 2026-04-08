'use client';

import { useEffect, useRef } from 'react';
import { useCalendarStore } from '@/store/useCalendarStore';

/**
 * Fetches Indian public holidays from Nager.Date (https://date.nager.at) via our
 * server-side proxy route. No API key required — completely free.
 *
 * Nager.Date covers national/gazetted public holidays.
 * Minor observances (Navratri, Karva Chauth, Ganesh Chaturthi, etc.) come from
 * the static HOLIDAYS array in the store as a supplement.
 *
 * Pre-fetches the previous, current, and next year so month navigation is instant.
 */
export function useGoogleCalendar() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const setGoogleEvents = useCalendarStore((s) => s.setGoogleEvents);
  const setGoogleEventsStatus = useCalendarStore((s) => s.setGoogleEventsStatus);

  // Track which years we've already fetched to avoid duplicate requests
  const fetchedYears = useRef<Set<number>>(new Set());

  useEffect(() => {
    const currentYear = parseInt(currentMonth.split('-')[0], 10);
    const yearsToFetch = [currentYear - 1, currentYear, currentYear + 1].filter(
      (y) => !fetchedYears.current.has(y)
    );

    if (yearsToFetch.length === 0) return;

    const fetchYear = async (year: number) => {
      fetchedYears.current.add(year);
      setGoogleEventsStatus('loading');
      try {
        const res = await fetch(`/api/google-calendar?year=${year}`);
        if (!res.ok) {
          console.warn(`[Nager.Date] Failed to fetch holidays for ${year}: ${res.status}`);
          setGoogleEventsStatus('error');
          return;
        }
        const data = await res.json();
        if (data.events?.length > 0) {
          setGoogleEvents(data.events, year);
        }
      } catch {
        // Network error — static holiday data is still shown as fallback
        setGoogleEventsStatus('error');
        fetchedYears.current.delete(year); // allow retry on next navigation
      }
    };

    yearsToFetch.forEach(fetchYear);
  }, [currentMonth, setGoogleEvents, setGoogleEventsStatus]);
}
