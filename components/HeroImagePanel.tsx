'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useCalendarStore } from '@/store/useCalendarStore';

// 5 dots = 5 browseable variants per month
const VARIANTS = 5;

// picsum.photos seed-based endpoint — free, no API key, 1000+ curated photos
function buildImageUrl(month: string, variant: number, sessionId: string) {
  return `https://picsum.photos/seed/${sessionId}-${month}-v${variant}/800/533`;
}

export function HeroImagePanel() {
  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const today = useCalendarStore((s) => s.today);

  // Unique per browser session — ensures fresh images on every page load
  const [sessionId] = useState(() => Math.random().toString(36).slice(2, 8));
  // Which of the 5 variant images is shown
  const [variant, setVariant] = useState(0);

  // Auto-reset to variant 0 whenever the month changes
  useEffect(() => {
    setVariant(0);
  }, [currentMonth]);

  // Auto-advance image every 7 seconds
  useEffect(() => {
    const id = setInterval(() => {
      setVariant((v) => (v + 1) % VARIANTS);
    }, 7000);
    return () => clearInterval(id);
  }, [currentMonth]); // reset timer when month changes too

  const [year, month] = currentMonth.split('-');
  const monthName = new Date(Number(year), Number(month) - 1, 1).toLocaleString('en-US', { month: 'long' });

  const imageUrl = buildImageUrl(currentMonth, variant, sessionId);

  // Month progress bar
  const isCurrentMonth = today.startsWith(currentMonth);
  const daysInMonth = new Date(Number(year), Number(month), 0).getDate();
  const dayOfMonth = parseInt(today.split('-')[2], 10);
  const monthProgress = isCurrentMonth ? (dayOfMonth / daysInMonth) * 100 : 0;

  return (
    <div className="relative w-full h-full overflow-hidden group" style={{ minHeight: 220 }}>
      {/* Image cross-fade on variant or month change */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentMonth}-${variant}-${sessionId}`}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={imageUrl}
            alt={`${monthName} ${year} landscape`}
            fill
            className="object-cover"
            priority
            unoptimized
            sizes="480px"
          />
        </motion.div>
      </AnimatePresence>

      {/* Bottom vignette for text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      {/* Month + Year label + dot nav */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentMonth}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-0 left-0 right-0 px-5 pb-4 flex items-end justify-between"
        >
          <div>
            <p
              className="leading-none font-display font-bold text-white select-none"
              style={{ fontSize: 'clamp(28px, 7vw, 40px)', textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
            >
              {monthName}
            </p>
            <p
              className="text-white/60 font-sans font-medium tracking-[0.18em] mt-0.5 select-none"
              style={{ fontSize: 13, textShadow: '0 1px 6px rgba(0,0,0,0.5)' }}
            >
              {year}
            </p>
          </div>

          {/* Dot nav — 5 photo variants for the current month */}
          <div className="flex gap-1.5 items-center pb-0.5">
            {Array.from({ length: VARIANTS }).map((_, i) => (
              <motion.button
                key={i}
                onClick={() => setVariant(i)}
                aria-label={`Photo variant ${i + 1}`}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.85 }}
                className={[
                  'rounded-full transition-all duration-300',
                  i === variant
                    ? 'w-5 h-1.5 bg-white shadow-sm'
                    : 'w-1.5 h-1.5 bg-white/45 hover:bg-white/70',
                ].join(' ')}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Refresh button — loads the next variant */}
      <motion.button
        whileHover={{ scale: 1.12, rotate: 45 }}
        whileTap={{ scale: 0.88 }}
        onClick={() => setVariant((v) => (v + 1) % VARIANTS)}
        aria-label="Next photo"
        className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-black/25 text-white/80 hover:bg-black/45 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
        style={{ backdropFilter: 'blur(6px)' }}
      >
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
        </svg>
      </motion.button>

      {/* Month progress bar */}
      {isCurrentMonth && (
        <div
          className="absolute bottom-0 left-0 right-0 h-[3px] pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.12)' }}
          aria-hidden
        >
          <motion.div
            className="h-full"
            style={{ background: 'hsl(var(--accent) / 0.65)' }}
            initial={{ width: '0%' }}
            animate={{ width: `${monthProgress}%` }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
          />
        </div>
      )}
    </div>
  );
}
