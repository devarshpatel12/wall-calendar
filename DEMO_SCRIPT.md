# Loom Demo Script — Wall Calendar

**Target Length:** Under 2 minutes  
**Hook:** "This is not just a calendar. It's an interactive scheduling experience."

---

## Script

### Intro (0:00 – 0:10)
> "Hey — I want to show you something I built. This is not just a calendar. It's an interactive scheduling experience. Built with Next.js, Framer Motion, and Zustand. Let me walk you through it."

**[Screen: Open localhost:3000 — app loads with entrance animation]**

---

### Month Navigation (0:10 – 0:22)
> "First — navigation. Watch how the months slide in. Direction-aware. Forward goes left, back goes right. Spring physics so it never feels mechanical."

**[Action: Click next month arrow ×3. Then click previous ×2. Press T to jump to today.]**

---

### Date Range Selection (0:22 – 0:45)
> "Now the star feature — range selection. I click a start date... hover... and watch the range fill in real time. It's liquid. I click the end date to lock it."

**[Action: Click April 8. Hover across to April 15 slowly. Click to confirm. Point at the Range Info Bar showing 8 days.]**

> "The info bar tells me exactly how many days I've selected, and I can add a note to this range instantly."

---

### Notes System (0:45 – 1:10)
> "Double-click any date to open the notes panel. This slides up with spring physics. I can add a note — give it a title, some content, and pick a color."

**[Action: Double-click a date. Panel slides up. Click 'Add Note'. Type "Team offsite". Pick Emerald color. Hit Save.]**

> "Notes are persisted to localStorage. They survive page reloads. And I can edit or delete any note right here."

**[Action: Hover a note card. Hit the pencil icon. Edit. Save.]**

---

### Dark Mode Toggle (1:10 – 1:22)
> "Dark mode — watch this toggle. It's not just a switch. Sun to moon, golden gradients to midnight sky."

**[Action: Click the ThemeToggle. Pause 1 second. Click again.]**

---

### Hero Image Panel (1:22 – 1:35)
> "The hero image rotates through 6 curated landscapes. Each one cross-fades with a subtle scale. The dot nav at the bottom lets you jump between them."

**[Action: Hover over image, click refresh icon ×3. Click dot nav directly.]**

---

### Responsiveness (1:35 – 1:50)
> "And it's fully responsive — on mobile the layout stacks, notes appear below, and everything stays touch-friendly."

**[Action: Open browser DevTools → Toggle device toolbar → Select iPhone 14.]**

---

### Close (1:50 – 2:00)
> "Clean architecture, TypeScript strict mode, reusable components, Zustand for state. Everything you'd expect from a production app."

**[Screen: Zoom out to show full layout one last time.]**

---

## Key Demo Tips
- Move cursor deliberately — hover animations are a selling point
- Let range selection breathe — slow hover reveals the liquid fill
- Show notes on a holiday date (it has dot indicators)
- Toggle dark mode at the end as a satisfying close

