'use client';

import { motion } from 'framer-motion';

const shimmer = {
  animate: { opacity: [0.5, 1, 0.5] },
  transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' as const },
};

function SkeletonBox({ className }: { className?: string }) {
  return (
    <motion.div
      animate={shimmer.animate}
      transition={shimmer.transition}
      className={`bg-surface-2 rounded-lg ${className}`}
    />
  );
}

export function CalendarSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-6 w-32" />
        <div className="flex gap-2">
          <SkeletonBox className="h-8 w-8 rounded-xl" />
          <SkeletonBox className="h-8 w-8 rounded-xl" />
        </div>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonBox key={i} className="h-4 mx-auto w-7" />
        ))}
      </div>

      {/* Grid */}
      {Array.from({ length: 6 }).map((_, week) => (
        <div key={week} className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }).map((_, day) => (
            <SkeletonBox
              key={day}
              className="h-9 w-9 mx-auto rounded-full"
  
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <motion.div
      animate={shimmer.animate}
      transition={shimmer.transition}
      className="w-full h-full min-h-[220px] bg-surface-2 rounded-2xl"
    />
  );
}
