'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCalendarStore, type CalendarNote, type NoteColor } from '@/store/useCalendarStore';
import { formatDisplayDate, formatRangeLabel, cn } from '@/utils/dateHelpers';

const NOTE_COLORS: { key: NoteColor; label: string; bg: string; ring: string; badge: string }[] = [
  { key: 'violet', label: 'Violet', bg: 'bg-violet-500/10 dark:bg-violet-500/20', ring: 'ring-violet-400/60', badge: 'bg-violet-500' },
  { key: 'rose',   label: 'Rose',   bg: 'bg-rose-500/10 dark:bg-rose-500/20',     ring: 'ring-rose-400/60',   badge: 'bg-rose-500' },
  { key: 'amber',  label: 'Amber',  bg: 'bg-amber-500/10 dark:bg-amber-500/20',   ring: 'ring-amber-400/60',  badge: 'bg-amber-500' },
  { key: 'emerald',label: 'Emerald',bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',ring:'ring-emerald-400/60',badge: 'bg-emerald-500' },
  { key: 'sky',    label: 'Sky',    bg: 'bg-sky-500/10 dark:bg-sky-500/20',       ring: 'ring-sky-400/60',    badge: 'bg-sky-500' },
  { key: 'neutral',label: 'Neutral',bg: 'bg-surface-2',                            ring: 'ring-ink-faint/40',  badge: 'bg-ink-faint' },
];

// Height-based entrance so the calendar right column expands naturally
const panelVariants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: 'auto' as const,
    transition: { type: 'spring' as const, stiffness: 260, damping: 28 },
  },
  exit: { opacity: 0, height: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as const } },
};

const listItemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, type: 'spring' as const, stiffness: 300, damping: 28 },
  }),
};

export function NotesPanel() {
  const notesPanelOpen = useCalendarStore((s) => s.notesPanelOpen);
  const selectedDateForNotes = useCalendarStore((s) => s.selectedDateForNotes);
  const notes = useCalendarStore((s) => s.notes);
  const closeNotesPanel = useCalendarStore((s) => s.closeNotesPanel);
  const addNote = useCalendarStore((s) => s.addNote);
  const updateNote = useCalendarStore((s) => s.updateNote);
  const deleteNote = useCalendarStore((s) => s.deleteNote);
  const range = useCalendarStore((s) => s.range);

  const dateNotes = selectedDateForNotes
    ? notes.filter((n) => n.dateKey === selectedDateForNotes)
    : [];

  const [showForm, setShowForm] = useState(false);

  // Reset form visibility when panel opens
  useEffect(() => {
    if (!notesPanelOpen) setShowForm(false);
  }, [notesPanelOpen]);

  const dateLabel = selectedDateForNotes
    ? formatDisplayDate(selectedDateForNotes)
    : '';

  const rangeLabel = range.start && range.end
    ? formatRangeLabel(range.start, range.end)
    : '';

  return (
    <AnimatePresence>
      {notesPanelOpen && (
        <motion.div
          key="notes-panel"
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="overflow-hidden"
        >
          {/* Inner panel: paper-toned card sitting inside the right column */}
          <div
            className="flex flex-col gap-4 max-h-[420px] mt-3 rounded-xl px-4 py-3"
            style={{
              background: 'hsl(var(--surface-2) / 0.45)',
              border: '1px solid hsl(var(--paper-edge) / 0.9)',
              overflow: 'hidden',   /* clip outer radius */
            }}
            role="dialog"
            aria-label={`Notes for ${dateLabel}`}
          >
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-faint mb-0.5">Notes</p>
              <h3 className="text-sm font-semibold text-ink leading-snug">{dateLabel}</h3>
              {rangeLabel && (
                <p className="text-xs text-ink-muted mt-0.5">Range: {rangeLabel}</p>
              )}
            </div>
            <button
              onClick={closeNotesPanel}
              aria-label="Close notes"
              className="w-7 h-7 flex items-center justify-center rounded-lg text-ink-faint hover:text-ink hover:bg-surface-2 transition-colors"
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Notes List — scrollable, min-h-0 allows flex shrink */}
          <div className="flex-1 overflow-y-auto overscroll-contain -mx-1 px-1 space-y-2 min-h-0" style={{ WebkitOverflowScrolling: 'touch' }}>
            <AnimatePresence initial={false}>
              {dateNotes.length === 0 && !showForm && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-6 text-center"
                >
                  <div className="w-10 h-10 mx-auto mb-3 rounded-2xl bg-surface-2 flex items-center justify-center">
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-ink-faint">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </div>
                  <p className="text-xs text-ink-faint">No notes for this day</p>
                  <p className="text-[10px] text-ink-faint/60 mt-0.5">Click &quot;Add Note&quot; to start</p>
                </motion.div>
              )}
              {dateNotes.map((note, i) => (
                <NoteCard key={note.id} note={note} index={i} onDelete={() => deleteNote(note.id)} />
              ))}
            </AnimatePresence>

            {/* Add Note Form */}
            <AnimatePresence>
              {showForm && selectedDateForNotes && (
                <NoteForm
                  dateKey={selectedDateForNotes}
                  onSave={(data) => {
                    addNote({ ...data, dateKey: selectedDateForNotes });
                    setShowForm(false);
                  }}
                  onCancel={() => setShowForm(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Add Button */}
          {!showForm && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-xs font-semibold transition-colors"
            >
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Note
            </motion.button>
          )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Note Card ──

interface NoteCardProps {
  note: CalendarNote;
  index: number;
  onDelete: () => void;
}

function NoteCard({ note, index, onDelete }: NoteCardProps) {
  const updateNote = useCalendarStore((s) => s.updateNote);
  const colorConfig = NOTE_COLORS.find((c) => c.key === note.color) ?? NOTE_COLORS[0];

  const [editing, setEditing] = useState(false);
  const [titleVal, setTitleVal] = useState(note.title);
  const [contentVal, setContentVal] = useState(note.content);

  const handleSave = () => {
    updateNote(note.id, { title: titleVal, content: contentVal });
    setEditing(false);
  };

  return (
    <motion.div
      variants={listItemVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      custom={index}
      layout
      className={cn(
        'rounded-xl p-3.5 ring-1 group relative',
        colorConfig.bg,
        colorConfig.ring,
      )}
    >
      {editing ? (
        <div className="space-y-2">
          <input
            autoFocus
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            placeholder="Note title"
            className="w-full bg-transparent text-sm font-medium text-ink border-b border-ink-faint/30 pb-1 outline-none placeholder:text-ink-faint"
          />
          <textarea
            value={contentVal}
            onChange={(e) => setContentVal(e.target.value)}
            placeholder="Add details..."
            rows={2}
            className="w-full bg-transparent text-xs text-ink-muted outline-none resize-none placeholder:text-ink-faint"
          />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setEditing(false)} className="text-xs text-ink-faint hover:text-ink transition-colors px-2 py-1">Cancel</button>
            <button onClick={handleSave} className="text-xs font-medium text-accent hover:text-accent/80 transition-colors px-2 py-1">Save</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              {note.title && (
                <p className="text-xs font-semibold text-ink mb-0.5 truncate">{note.title}</p>
              )}
              {note.content && (
                <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">{note.content}</p>
              )}
            </div>
            <span className={cn('w-2 h-2 rounded-full mt-0.5 flex-shrink-0', colorConfig.badge)} />
          </div>

          {/* Actions — always visible on touch, hover-reveal on mouse */}
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
            <button
              onClick={() => setEditing(true)}
              className="w-6 h-6 flex items-center justify-center rounded-lg bg-surface-0/80 text-ink-faint hover:text-ink transition-colors"
              aria-label="Edit note"
            >
              <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
              </svg>
            </button>
            <button
              onClick={onDelete}
              className="w-6 h-6 flex items-center justify-center rounded-lg bg-surface-0/80 text-ink-faint hover:text-rose-400 transition-colors"
              aria-label="Delete note"
            >
              <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

// ── Note Form ──

interface NoteFormProps {
  dateKey: string;
  onSave: (data: { title: string; content: string; color: NoteColor }) => void;
  onCancel: () => void;
}

function NoteForm({ dateKey, onSave, onCancel }: NoteFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('violet');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onSave({ title: title.trim(), content: content.trim(), color });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      onSubmit={handleSubmit}
      className="rounded-xl p-3.5 ring-1 ring-accent/30 bg-accent/5 space-y-3"
    >
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title (optional)"
        className="w-full bg-transparent text-sm font-medium text-ink border-b border-ink-faint/20 pb-1.5 outline-none placeholder:text-ink-faint focus:border-accent/40 transition-colors"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
        rows={3}
        className="w-full bg-transparent text-xs text-ink-muted outline-none resize-none placeholder:text-ink-faint leading-relaxed"
      />

      {/* Color Picker */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-ink-faint mr-1 font-medium">Color:</span>
        {NOTE_COLORS.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setColor(c.key)}
            className={cn(
              'w-4 h-4 rounded-full transition-transform',
              c.badge,
              color === c.key && 'ring-2 ring-offset-1 ring-ink/30 scale-110'
            )}
            aria-label={c.label}
          />
        ))}
      </div>

      <div className="flex gap-2 justify-end pt-1">
        <button type="button" onClick={onCancel} className="text-xs text-ink-faint hover:text-ink transition-colors px-3 py-1.5 rounded-lg hover:bg-surface-2">
          Cancel
        </button>
        <button
          type="submit"
          className="text-xs font-semibold text-white bg-accent hover:bg-accent/90 transition-colors px-3 py-1.5 rounded-lg"
        >
          Save
        </button>
      </div>
    </motion.form>
  );
}
