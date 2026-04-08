# Wall Calendar

> A production-grade, design-driven interactive wall calendar built with Next.js, Framer Motion, Zustand, and Tailwind CSS.

![Wall Calendar Preview](https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80)

---

## Features

### Calendar System
- **Monthly grid** — perfectly aligned 6-week 42-cell layout with smart date rendering
- **Current date highlight** — always visible, with an animated ring indicator
- **Smooth month navigation** — direction-aware slide animation with spring physics

### Date Range Selection
- **Click-to-select** — click a start date, hover to preview range, click to confirm end
- **Visual hierarchy** — distinct styles for start date, end date, and in-between days
- **Range info bar** — live counter showing selected duration and quick "Add Note" action
- **Keyboard shortcut** — `Esc` to clear range

### Notes System
- **Double-click any date** to open the notes panel
- **Add / Edit / Delete** notes inline with smooth transition states  
- **6 color options** — Violet, Rose, Amber, Emerald, Sky, Neutral
- **Persisted to localStorage** via Zustand middleware — survives page reload

### Animations (Framer Motion)
- **Month transitions** — direction-aware slide (`← backward`, `→ forward`) with spring easing
- **Date cell interactions** — spring scale on hover, press feedback, glow on selection
- **Notes panel** — slides up with spring physics, staggered list entrance
- **Hero image** — cross-fade with scale on change
- **Dark mode toggle** — animated thumb with sun/moon icon swap
- **Range info bar** — smooth mount/unmount with layout animations

### Dark / Light Mode
- Animated toggle switch with gradients (midnight sky ↔ golden sun)
- System preference detection on first load
- Persisted to localStorage

### Holidays & Events
- US public holidays pre-loaded for 2025–2026
- Color-coded dot indicators: 🔴 Major holiday, 🟡 Minor event, 🟣 Note
- Accessible via ARIA labels on date cells

### Hero Image Panel
- 6 curated landscape photos from Unsplash
- Cross-fade transition on change
- Dot navigation with animated active indicator
- Dynamic month/year badge overlay

### Keyboard Navigation
| Key | Action |
|-----|--------|
| `Alt/⌘ + →` | Next month |
| `Alt/⌘ + ←` | Previous month |
| `T` | Jump to today |
| `Esc` | Clear selection / close notes |

### Accessibility
- Full ARIA roles (`grid`, `gridcell`, `dialog`)
- `aria-label` on every date cell with holiday and note info
- `aria-pressed` and `aria-selected` on range cells
- Keyboard-navigable with visible focus states

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion v12 |
| State | Zustand v5 (with `persist` middleware) |
| Date math | date-fns v4 |

---

## Project Structure

```
/
├── app/
│   ├── globals.css          # Tailwind v4 config + CSS custom properties
│   ├── layout.tsx           # Root layout with theme script injection
│   └── page.tsx             # Main page layout (desktop / mobile responsive)
│
├── components/
│   ├── CalendarContainer.tsx  # Header + animated month grid wrapper
│   ├── CalendarGrid.tsx       # 6×7 grid with memoized rows
│   ├── DateCell.tsx           # Individual date cell (range, today, holiday, notes)
│   ├── HeroImagePanel.tsx     # Rotating hero image with overlays
│   ├── NotesPanel.tsx         # Notes dialog with add/edit/delete
│   ├── RangeInfoBar.tsx       # Live selection status bar
│   ├── Skeleton.tsx           # Loading skeleton for calendar & hero
│   └── ThemeToggle.tsx        # Animated dark/light toggle
│
├── hooks/
│   ├── useCalendar.ts         # Month navigation + grid data
│   ├── useDateRange.ts        # Click/hover range selection logic
│   ├── useKeyboardNav.ts      # Global keyboard shortcuts
│   └── useLocalStorage.ts     # Theme sync from localStorage
│
├── store/
│   └── useCalendarStore.ts    # Zustand store (all state + actions + derived)
│
├── utils/
│   └── dateHelpers.ts         # Grid builder, date formatters, cn() utility
│
└── types/
    └── globals.d.ts           # CSS module type declarations
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the project
git clone https://github.com/your-username/wall-calendar.git
cd wall-calendar

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## Design System

The app uses CSS custom properties for a fully themeable design:

```css
/* Light mode (default) */
--surface-0: 0 0% 100%;        /* Pure white card background */
--surface-1: 220 14% 96%;      /* Page background */  
--surface-2: 220 13% 91%;      /* Hover/subtle fills */
--accent: 243 75% 59%;         /* Indigo accent */
--ink: 222 47% 11%;            /* Primary text */
--ink-muted: 215 16% 47%;      /* Secondary text */
--ink-faint: 220 13% 69%;      /* Disabled / placeholder */
```

All components use `glass` utility class for the glassmorphism effect:
```css
.glass {
  background: rgba(255,255,255,0.72);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255,255,255,0.5);
}
```

---

## Screenshots

| Light Mode | Dark Mode |
|-----------|-----------|
| *(Add screenshot)* | *(Add screenshot)* |

---

## License

MIT
