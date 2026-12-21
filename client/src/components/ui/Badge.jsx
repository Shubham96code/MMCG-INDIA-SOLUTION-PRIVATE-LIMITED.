import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-white/[0.06] text-[#D8E0EB] border-white/12',
  blue: 'bg-[#A99BFF]/14 text-[#DDD6FF] border-[#A99BFF]/32',
  pink: 'bg-[#A99BFF]/18 text-[#E5E0FF] border-[#A99BFF]/40',
  emerald: 'bg-[#142D28] text-[#9DE8C8] border-[#19A987]/38',
  emeraldSolid: 'bg-[#19A987] text-[#091916] font-bold border-[#19A987]',
  teal: 'bg-[#142D28] text-[#F5F4EF] border-[#9DE8C8]/25',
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
