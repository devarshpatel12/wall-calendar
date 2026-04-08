'use client';

import { motion } from 'framer-motion';
import { useCalendarStore } from '@/store/useCalendarStore';

export function ThemeToggle() {
  const theme = useCalendarStore((s) => s.theme);
  const toggleTheme = useCalendarStore((s) => s.toggleTheme);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <motion.button
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.93 }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="relative w-14 h-7 rounded-full bg-surface-2 border border-glass p-0.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
    >
      {/* Track */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          background: isDark
            ? 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)'
            : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Stars (dark mode only) */}
      {isDark && (
        <>
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute top-1.5 left-2 w-0.5 h-0.5 rounded-full bg-white/70"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, transition: { delay: 0.05 } }}
            exit={{ opacity: 0 }}
            className="absolute top-3 left-3.5 w-0.5 h-0.5 rounded-full bg-white/50"
          />
        </>
      )}

      {/* Thumb */}
      <motion.div
        className="relative z-10 w-6 h-6 rounded-full shadow-md flex items-center justify-center"
        animate={{
          x: isDark ? 28 : 0,
          background: isDark ? '#e0e7ff' : '#ffffff',
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
      >
        {isDark ? (
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#4338ca" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
        ) : (
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#d97706" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
          </svg>
        )}
      </motion.div>
    </motion.button>
  );
}
