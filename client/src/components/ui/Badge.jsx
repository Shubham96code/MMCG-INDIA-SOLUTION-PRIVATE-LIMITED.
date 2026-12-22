import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-[#F7FAFC] text-[#293638] border-[#E8EDF2]',
  blue: 'bg-[#EAF3FF] text-[#123B45] border-[#d6e6ff]',
  pink: 'bg-[#FCE7F3] text-[#9D174D] border-[#f9d0e6]',
  emerald: 'bg-[#E6F7F2] text-[#0F766E] border-[#c8eee2]',
  emeraldSolid: 'bg-[#19A987] text-white border-[#19A987]',
  teal: 'bg-[#123B45] text-white border-[#123B45]',
};

export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold tracking-[0.03em] leading-snug ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
