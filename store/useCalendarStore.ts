import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isSameDay,
  isWithinInterval,
  parseISO,
} from 'date-fns';

// ===== Types =====

export type CalendarView = 'month';
export type Theme = 'light' | 'dark' | 'system';

export interface CalendarNote {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  dateKey: string;        // ISO "yyyy-MM-dd" for single, "yyyy-MM-dd_yyyy-MM-dd" for range
  rangeStart?: string;
  rangeEnd?: string;
  createdAt: string;
  updatedAt: string;
}

export type NoteColor = 'violet' | 'rose' | 'amber' | 'emerald' | 'sky' | 'neutral';

export interface DateRangeState {
  start: string | null;   // ISO date string "yyyy-MM-dd"
  end: string | null;
  selecting: boolean;     // true = user clicked start, waiting for end
  hoverDate: string | null;
}

export interface HeroImage {
  url: string;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
}

// ===== Hero Images Pool (12 images — one per month, cycles with month navigation) =====
// Uses picsum.photos — free, no API key required, stable seed-based URLs
export const HERO_IMAGES: HeroImage[] = [
  { url: 'https://picsum.photos/seed/cal-jan/800/533', alt: 'Winter mountain landscape' },
  { url: 'https://picsum.photos/seed/cal-feb/800/533', alt: 'Misty forest in early spring' },
  { url: 'https://picsum.photos/seed/cal-mar/800/533', alt: 'Spring meadow in bloom' },
  { url: 'https://picsum.photos/seed/cal-apr/800/533', alt: 'Rainy forest path' },
  { url: 'https://picsum.photos/seed/cal-may/800/533', alt: 'Rolling green hills' },
  { url: 'https://picsum.photos/seed/cal-jun/800/533', alt: 'Coastal cliffs at sunrise' },
  { url: 'https://picsum.photos/seed/cal-jul/800/533', alt: 'Sunny mountain lake' },
  { url: 'https://picsum.photos/seed/cal-aug/800/533', alt: 'Golden summer valley' },
  { url: 'https://picsum.photos/seed/cal-sep/800/533', alt: 'Autumn forest reflection' },
  { url: 'https://picsum.photos/seed/cal-oct/800/533', alt: 'Orange autumn leaves' },
  { url: 'https://picsum.photos/seed/cal-nov/800/533', alt: 'Foggy pine forest' },
  { url: 'https://picsum.photos/seed/cal-dec/800/533', alt: 'Snowy winter pine forest' },
];

// ===== Indian Holiday & Events Data (2024 – 2027) =====
export interface Holiday {
  name: string;
  date: string; // "yyyy-MM-dd"
  type: 'major' | 'minor'; // major = Public / Gazetted Holiday, minor = Event / Observance
}

export const HOLIDAYS: Holiday[] = [

  // ════════════════════════════════════════════
  //  2024
  // ════════════════════════════════════════════

  // Public / Gazetted Holidays
  { name: "New Year's Day",        date: '2024-01-01', type: 'major' },
  { name: 'Republic Day',          date: '2024-01-26', type: 'major' },
  { name: 'Maha Shivratri',        date: '2024-03-08', type: 'major' },
  { name: 'Holi',                  date: '2024-03-25', type: 'major' },
  { name: 'Ugadi / Gudi Padwa',    date: '2024-04-09', type: 'major' },
  { name: 'Ram Navami',            date: '2024-04-17', type: 'major' },
  { name: 'Eid ul-Fitr',           date: '2024-04-11', type: 'major' },
  { name: 'Good Friday',           date: '2024-03-29', type: 'major' },
  { name: 'Dr. Ambedkar Jayanti',  date: '2024-04-14', type: 'major' },
  { name: 'Mahavir Jayanti',       date: '2024-04-21', type: 'major' },
  { name: 'Buddha Purnima',        date: '2024-05-23', type: 'major' },
  { name: 'Eid ul-Adha',           date: '2024-06-17', type: 'major' },
  { name: 'Muharram',              date: '2024-07-17', type: 'major' },
  { name: 'Independence Day',      date: '2024-08-15', type: 'major' },
  { name: 'Janmashtami',           date: '2024-08-26', type: 'major' },
  { name: 'Milad-un-Nabi',         date: '2024-09-16', type: 'major' },
  { name: 'Gandhi Jayanti',        date: '2024-10-02', type: 'major' },
  { name: 'Dussehra',              date: '2024-10-12', type: 'major' },
  { name: 'Diwali',                date: '2024-11-01', type: 'major' },
  { name: 'Guru Nanak Jayanti',    date: '2024-11-15', type: 'major' },
  { name: 'Christmas Day',         date: '2024-12-25', type: 'major' },

  // Events / Observances
  { name: 'Lohri',                 date: '2024-01-13', type: 'minor' },
  { name: 'Makar Sankranti',       date: '2024-01-15', type: 'minor' },
  { name: 'Vasant Panchami',       date: '2024-02-14', type: 'minor' },
  { name: 'Holika Dahan',          date: '2024-03-24', type: 'minor' },
  { name: 'Baisakhi',              date: '2024-04-13', type: 'minor' },
  { name: 'Akshaya Tritiya',       date: '2024-05-10', type: 'minor' },
  { name: 'Guru Purnima',          date: '2024-07-21', type: 'minor' },
  { name: 'Raksha Bandhan',        date: '2024-08-19', type: 'minor' },
  { name: 'Onam',                  date: '2024-09-05', type: 'minor' },
  { name: 'Navratri (start)',      date: '2024-10-03', type: 'minor' },
  { name: 'Karva Chauth',          date: '2024-10-20', type: 'minor' },
  { name: 'Dhanteras',             date: '2024-10-29', type: 'minor' },
  { name: 'Bhai Dooj',             date: '2024-11-03', type: 'minor' },
  { name: 'Ganesh Chaturthi',      date: '2024-09-07', type: 'minor' },
  { name: 'Chhath Puja',           date: '2024-11-07', type: 'minor' },
  { name: "New Year's Eve",        date: '2024-12-31', type: 'minor' },

  // ════════════════════════════════════════════
  //  2025
  // ════════════════════════════════════════════

  // Public / Gazetted Holidays
  { name: "New Year's Day",        date: '2025-01-01', type: 'major' },
  { name: 'Republic Day',          date: '2025-01-26', type: 'major' },
  { name: 'Maha Shivratri',        date: '2025-02-26', type: 'major' },
  { name: 'Holi',                  date: '2025-03-14', type: 'major' },
  { name: 'Ugadi / Gudi Padwa',    date: '2025-03-30', type: 'major' },
  { name: 'Eid ul-Fitr',           date: '2025-03-31', type: 'major' },
  { name: 'Ram Navami',            date: '2025-04-06', type: 'major' },
  { name: 'Good Friday',           date: '2025-04-18', type: 'major' },
  { name: 'Dr. Ambedkar Jayanti',  date: '2025-04-14', type: 'major' },
  { name: 'Mahavir Jayanti',       date: '2025-04-10', type: 'major' },
  { name: 'Buddha Purnima',        date: '2025-05-12', type: 'major' },
  { name: 'Eid ul-Adha',           date: '2025-06-07', type: 'major' },
  { name: 'Muharram',              date: '2025-07-06', type: 'major' },
  { name: 'Independence Day',      date: '2025-08-15', type: 'major' },
  { name: 'Janmashtami',           date: '2025-08-16', type: 'major' },
  { name: 'Milad-un-Nabi',         date: '2025-09-05', type: 'major' },
  { name: 'Gandhi Jayanti',        date: '2025-10-02', type: 'major' },
  { name: 'Dussehra',              date: '2025-10-02', type: 'major' },
  { name: 'Diwali',                date: '2025-10-20', type: 'major' },
  { name: 'Guru Nanak Jayanti',    date: '2025-11-05', type: 'major' },
  { name: 'Christmas Day',         date: '2025-12-25', type: 'major' },

  // Events / Observances
  { name: 'Lohri',                 date: '2025-01-13', type: 'minor' },
  { name: 'Makar Sankranti',       date: '2025-01-14', type: 'minor' },
  { name: 'Vasant Panchami',       date: '2025-02-02', type: 'minor' },
  { name: 'Holika Dahan',          date: '2025-03-13', type: 'minor' },
  { name: 'Baisakhi',              date: '2025-04-13', type: 'minor' },
  { name: 'Akshaya Tritiya',       date: '2025-04-30', type: 'minor' },
  { name: 'Guru Purnima',          date: '2025-07-10', type: 'minor' },
  { name: 'Raksha Bandhan',        date: '2025-08-09', type: 'minor' },
  { name: 'Onam',                  date: '2025-09-05', type: 'minor' },
  { name: 'Navratri (start)',      date: '2025-09-22', type: 'minor' },
  { name: 'Karva Chauth',          date: '2025-10-10', type: 'minor' },
  { name: 'Dhanteras',             date: '2025-10-18', type: 'minor' },
  { name: 'Bhai Dooj',             date: '2025-10-23', type: 'minor' },
  { name: 'Ganesh Chaturthi',      date: '2025-08-27', type: 'minor' },
  { name: 'Chhath Puja',           date: '2025-10-28', type: 'minor' },
  { name: "New Year's Eve",        date: '2025-12-31', type: 'minor' },

  // ════════════════════════════════════════════
  //  2026
  // ════════════════════════════════════════════

  // Public / Gazetted Holidays
  { name: "New Year's Day",        date: '2026-01-01', type: 'major' },
  { name: 'Republic Day',          date: '2026-01-26', type: 'major' },
  { name: 'Maha Shivratri',        date: '2026-02-17', type: 'major' },
  { name: 'Holi',                  date: '2026-03-03', type: 'major' },
  { name: 'Ugadi / Gudi Padwa',    date: '2026-03-19', type: 'major' },
  { name: 'Ram Navami',            date: '2026-03-27', type: 'major' },
  { name: 'Eid ul-Fitr',           date: '2026-03-20', type: 'major' },
  { name: 'Good Friday',           date: '2026-04-03', type: 'major' },
  { name: 'Dr. Ambedkar Jayanti',  date: '2026-04-14', type: 'major' },
  { name: 'Mahavir Jayanti',       date: '2026-04-28', type: 'major' },
  { name: 'Buddha Purnima',        date: '2026-05-31', type: 'major' },
  { name: 'Eid ul-Adha',           date: '2026-05-27', type: 'major' },
  { name: 'Muharram',              date: '2026-06-26', type: 'major' },
  { name: 'Independence Day',      date: '2026-08-15', type: 'major' },
  { name: 'Janmashtami',           date: '2026-09-04', type: 'major' },
  { name: 'Milad-un-Nabi',         date: '2026-08-25', type: 'major' },
  { name: 'Gandhi Jayanti',        date: '2026-10-02', type: 'major' },
  { name: 'Dussehra',              date: '2026-10-21', type: 'major' },
  { name: 'Diwali',                date: '2026-11-08', type: 'major' },
  { name: 'Guru Nanak Jayanti',    date: '2026-11-24', type: 'major' },
  { name: 'Christmas Day',         date: '2026-12-25', type: 'major' },

  // Events / Observances
  { name: 'Lohri',                 date: '2026-01-13', type: 'minor' },
  { name: 'Makar Sankranti',       date: '2026-01-14', type: 'minor' },
  { name: 'Vasant Panchami',       date: '2026-01-23', type: 'minor' },
  { name: 'Holika Dahan',          date: '2026-03-02', type: 'minor' },
  { name: 'Baisakhi',              date: '2026-04-13', type: 'minor' },
  { name: 'Akshaya Tritiya',       date: '2026-04-19', type: 'minor' },
  { name: 'Guru Purnima',          date: '2026-07-01', type: 'minor' },
  { name: 'Raksha Bandhan',        date: '2026-08-29', type: 'minor' },
  { name: 'Onam',                  date: '2026-08-26', type: 'minor' },
  { name: 'Navratri (start)',      date: '2026-10-11', type: 'minor' },
  { name: 'Karva Chauth',          date: '2026-10-27', type: 'minor' },
  { name: 'Dhanteras',             date: '2026-11-06', type: 'minor' },
  { name: 'Bhai Dooj',             date: '2026-11-11', type: 'minor' },
  { name: 'Ganesh Chaturthi',      date: '2026-08-17', type: 'minor' },
  { name: 'Chhath Puja',           date: '2026-11-15', type: 'minor' },
  { name: "New Year's Eve",        date: '2026-12-31', type: 'minor' },

  // ════════════════════════════════════════════
  //  2027
  // ════════════════════════════════════════════

  // Public / Gazetted Holidays
  { name: "New Year's Day",        date: '2027-01-01', type: 'major' },
  { name: 'Republic Day',          date: '2027-01-26', type: 'major' },
  { name: 'Maha Shivratri',        date: '2027-03-08', type: 'major' },
  { name: 'Holi',                  date: '2027-03-22', type: 'major' },
  { name: 'Ugadi / Gudi Padwa',    date: '2027-04-06', type: 'major' },
  { name: 'Eid ul-Fitr',           date: '2027-03-09', type: 'major' },
  { name: 'Ram Navami',            date: '2027-04-15', type: 'major' },
  { name: 'Good Friday',           date: '2027-03-26', type: 'major' },
  { name: 'Dr. Ambedkar Jayanti',  date: '2027-04-14', type: 'major' },
  { name: 'Mahavir Jayanti',       date: '2027-04-18', type: 'major' },
  { name: 'Buddha Purnima',        date: '2027-05-20', type: 'major' },
  { name: 'Eid ul-Adha',           date: '2027-05-17', type: 'major' },
  { name: 'Muharram',              date: '2027-06-16', type: 'major' },
  { name: 'Independence Day',      date: '2027-08-15', type: 'major' },
  { name: 'Janmashtami',           date: '2027-08-25', type: 'major' },
  { name: 'Milad-un-Nabi',         date: '2027-08-14', type: 'major' },
  { name: 'Gandhi Jayanti',        date: '2027-10-02', type: 'major' },
  { name: 'Dussehra',              date: '2027-10-10', type: 'major' },
  { name: 'Diwali',                date: '2027-10-29', type: 'major' },
  { name: 'Guru Nanak Jayanti',    date: '2027-11-14', type: 'major' },
  { name: 'Christmas Day',         date: '2027-12-25', type: 'major' },

  // Events / Observances
  { name: 'Lohri',                 date: '2027-01-13', type: 'minor' },
  { name: 'Makar Sankranti',       date: '2027-01-14', type: 'minor' },
  { name: 'Vasant Panchami',       date: '2027-02-12', type: 'minor' },
  { name: 'Holika Dahan',          date: '2027-03-21', type: 'minor' },
  { name: 'Baisakhi',              date: '2027-04-13', type: 'minor' },
  { name: 'Akshaya Tritiya',       date: '2027-05-08', type: 'minor' },
  { name: 'Guru Purnima',          date: '2027-07-20', type: 'minor' },
  { name: 'Raksha Bandhan',        date: '2027-08-19', type: 'minor' },
  { name: 'Onam',                  date: '2027-09-15', type: 'minor' },
  { name: 'Navratri (start)',      date: '2027-10-30', type: 'minor' },
  { name: 'Karva Chauth',          date: '2027-10-16', type: 'minor' },
  { name: 'Dhanteras',             date: '2027-10-27', type: 'minor' },
  { name: 'Bhai Dooj',             date: '2027-11-01', type: 'minor' },
  { name: 'Ganesh Chaturthi',      date: '2027-09-06', type: 'minor' },
  { name: 'Chhath Puja',           date: '2027-11-05', type: 'minor' },
  { name: "New Year's Eve",        date: '2027-12-31', type: 'minor' },
];

// ===== Store Interface =====
interface CalendarStore {
  // Current view state
  currentMonth: string;  // "yyyy-MM"
  today: string;         // "yyyy-MM-dd"
  theme: Theme;
  heroImageIndex: number;

  // Date range selection
  range: DateRangeState;

  // Notes (persisted)
  notes: CalendarNote[];

  // Google Calendar events (fetched at runtime, not persisted)
  googleEvents: Holiday[];
  googleEventsStatus: 'idle' | 'loading' | 'loaded' | 'error';

  // UI state
  selectedDateForNotes: string | null;
  notesPanelOpen: boolean;
  editingNoteId: string | null;
  isTransitioning: boolean;
  transitionDirection: 'forward' | 'backward';

  // Actions: Navigation
  goToNextMonth: () => void;
  goToPrevMonth: () => void;
  goToToday: () => void;

  // Actions: Theme
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;

  // Actions: Hero Image
  nextHeroImage: () => void;
  setHeroImageIndex: (index: number) => void;

  // Actions: Date Range
  startRangeSelection: (dateKey: string) => void;
  updateRangeHover: (dateKey: string | null) => void;
  completeRange: (dateKey: string) => void;
  clearRange: () => void;

  // Actions: Google Calendar
  setGoogleEvents: (events: Holiday[], year: number) => void;
  setGoogleEventsStatus: (status: 'idle' | 'loading' | 'loaded' | 'error') => void;

  // Actions: Notes
  openNotesForDate: (dateKey: string) => void;
  closeNotesPanel: () => void;
  addNote: (note: Omit<CalendarNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Pick<CalendarNote, 'title' | 'content' | 'color'>>) => void;
  deleteNote: (id: string) => void;
  setEditingNote: (id: string | null) => void;

  // Derived helpers
  getNotesForDate: (dateKey: string) => CalendarNote[];
  getHolidayForDate: (dateKey: string) => Holiday | undefined;
  isInRange: (dateKey: string) => boolean;
  isRangeStart: (dateKey: string) => boolean;
  isRangeEnd: (dateKey: string) => boolean;
}

// ===== Store Implementation =====
export const useCalendarStore = create<CalendarStore>()(
  persist(
    (set, get) => ({
      currentMonth: format(new Date(), 'yyyy-MM'),
      today: format(new Date(), 'yyyy-MM-dd'),
      theme: 'system',
      heroImageIndex: 0,

      range: {
        start: null,
        end: null,
        selecting: false,
        hoverDate: null,
      },

      notes: [],
      googleEvents: [],
      googleEventsStatus: 'idle',
      selectedDateForNotes: null,
      notesPanelOpen: false,
      editingNoteId: null,
      isTransitioning: false,
      transitionDirection: 'forward',

      // ── Navigation ──
      goToNextMonth: () => {
        const { currentMonth } = get();
        const [year, month] = currentMonth.split('-').map(Number);
        const next = month === 12
          ? `${year + 1}-01`
          : `${year}-${String(month + 1).padStart(2, '0')}`;
        set({ currentMonth: next, transitionDirection: 'forward', isTransitioning: true });
        setTimeout(() => set({ isTransitioning: false }), 400);
      },

      goToPrevMonth: () => {
        const { currentMonth } = get();
        const [year, month] = currentMonth.split('-').map(Number);
        const prev = month === 1
          ? `${year - 1}-12`
          : `${year}-${String(month - 1).padStart(2, '0')}`;
        set({ currentMonth: prev, transitionDirection: 'backward', isTransitioning: true });
        setTimeout(() => set({ isTransitioning: false }), 400);
      },

      goToToday: () => {
        const todayMonth = format(new Date(), 'yyyy-MM');
        const { currentMonth } = get();
        const direction = todayMonth >= currentMonth ? 'forward' : 'backward';
        set({ currentMonth: todayMonth, transitionDirection: direction, isTransitioning: true, today: format(new Date(), 'yyyy-MM-dd') });
        setTimeout(() => set({ isTransitioning: false }), 400);
      },

      // ── Theme ──
      setTheme: (theme) => {
        const root = document.documentElement;
        if (theme === 'dark') {
          root.classList.add('dark');
        } else if (theme === 'light') {
          root.classList.remove('dark');
        } else {
          // system
          if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            root.classList.add('dark');
          } else {
            root.classList.remove('dark');
          }
        }
        localStorage.setItem('wall-calendar-theme', theme);
        set({ theme });
      },

      toggleTheme: () => {
        const root = document.documentElement;
        const isDark = root.classList.contains('dark');
        const newTheme: Theme = isDark ? 'light' : 'dark';
        if (newTheme === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
        localStorage.setItem('wall-calendar-theme', newTheme);
        set({ theme: newTheme });
      },

      // ── Hero Image ──
      nextHeroImage: () => {
        const { heroImageIndex } = get();
        set({ heroImageIndex: (heroImageIndex + 1) % HERO_IMAGES.length });
      },

      setHeroImageIndex: (index) => set({ heroImageIndex: index }),

      // ── Google Calendar ──
      setGoogleEvents: (events, _year) => {
        set((state) => ({
          // Merge: remove any existing entries for that year's dates, then add new ones
          googleEvents: [
            ...state.googleEvents.filter((e) => !events.some((n) => n.date === e.date)),
            ...events,
          ],
          googleEventsStatus: 'loaded',
        }));
      },

      setGoogleEventsStatus: (status) => set({ googleEventsStatus: status }),

      // ── Range Selection ──
      startRangeSelection: (dateKey) => {
        set({
          range: {
            start: dateKey,
            end: null,
            selecting: true,
            hoverDate: null,
          },
        });
      },

      updateRangeHover: (dateKey) => {
        const { range } = get();
        if (!range.selecting) return;
        set({ range: { ...range, hoverDate: dateKey } });
      },

      completeRange: (dateKey) => {
        const { range } = get();
        if (!range.start) return;

        const startDate = parseISO(range.start);
        const endDate = parseISO(dateKey);

        let start = range.start;
        let end = dateKey;

        // Ensure start <= end
        if (endDate < startDate) {
          [start, end] = [end, start];
        }

        set({
          range: {
            start,
            end,
            selecting: false,
            hoverDate: null,
          },
        });
      },

      clearRange: () => {
        set({
          range: { start: null, end: null, selecting: false, hoverDate: null },
        });
      },

      // ── Notes Panel ──
      openNotesForDate: (dateKey) => {
        set({ selectedDateForNotes: dateKey, notesPanelOpen: true });
      },

      closeNotesPanel: () => {
        set({ notesPanelOpen: false, editingNoteId: null });
        setTimeout(() => set({ selectedDateForNotes: null }), 300);
      },

      addNote: (note) => {
        const newNote: CalendarNote = {
          ...note,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ notes: [...state.notes, newNote] }));
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        }));
      },

      deleteNote: (id: string) => {
        set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }));
      },

      setEditingNote: (id) => set({ editingNoteId: id }),

      // ── Derived Getters ──
      getNotesForDate: (dateKey) => {
        return get().notes.filter((n) => n.dateKey === dateKey || n.rangeStart === dateKey || n.rangeEnd === dateKey);
      },

      getHolidayForDate: (dateKey) => {
        const { googleEvents, googleEventsStatus } = get();
        const year = dateKey.slice(0, 4);
        const hasNagerDataForYear =
          googleEventsStatus === 'loaded' &&
          googleEvents.some((h) => h.date.startsWith(year));

        if (hasNagerDataForYear) {
          // Nager.Date covers major/public holidays — check it first
          const nagerEvent = googleEvents.find((h) => h.date === dateKey);
          if (nagerEvent) return nagerEvent;
          // Supplement with static MINOR events (observances Nager.Date doesn’t include)
          return HOLIDAYS.find((h) => h.date === dateKey && h.type === 'minor');
        }

        // Nager.Date not yet loaded — fall back to full static data
        return HOLIDAYS.find((h) => h.date === dateKey);
      },

      isInRange: (dateKey) => {
        const { range } = get();
        const effectiveEnd = range.selecting ? (range.hoverDate ?? range.end) : range.end;
        if (!range.start || !effectiveEnd) return false;

        try {
          const start = parseISO(range.start);
          const end = parseISO(effectiveEnd);
          const date = parseISO(dateKey);
          const [s, e] = start <= end ? [start, end] : [end, start];
          return isWithinInterval(date, { start: s, end: e });
        } catch {
          return false;
        }
      },

      isRangeStart: (dateKey) => {
        const { range } = get();
        if (!range.start) return false;
        const effectiveEnd = range.selecting ? (range.hoverDate ?? range.end) : range.end;
        if (!effectiveEnd) return range.start === dateKey;
        const start = parseISO(range.start);
        const end = parseISO(effectiveEnd);
        const isStart = start <= end ? range.start === dateKey : effectiveEnd === dateKey;
        return isStart;
      },

      isRangeEnd: (dateKey) => {
        const { range } = get();
        const effectiveEnd = range.selecting ? (range.hoverDate ?? range.end) : range.end;
        if (!range.start || !effectiveEnd) return false;
        const start = parseISO(range.start);
        const end = parseISO(effectiveEnd);
        const isEnd = start <= end ? effectiveEnd === dateKey : range.start === dateKey;
        return isEnd;
      },
    }),
    {
      name: 'wall-calendar-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        notes: state.notes,
        theme: state.theme,
        heroImageIndex: state.heroImageIndex,
        currentMonth: state.currentMonth,
      }),
    }
  )
);
