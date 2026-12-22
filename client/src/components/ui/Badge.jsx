import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-[#FAF8F2] text-[#292B29] border-[#EAE8E2]',
  blue: 'bg-[#FAF8F2] text-[#263F35] border-[#DED6C1]',
  pink: 'bg-[#F6F1E6] text-[#7D6330] border-[#DFD2B5]',
  emerald: 'bg-[#EEF2EF] text-[#263F35] border-[#D2DBD5]',
  emeraldSolid: 'bg-[#263F35] text-white border-[#263F35]',
  teal: 'bg-[#263F35] text-[#FAF8F2] border-[#263F35]',
  gold: 'bg-[#F6F1E6] text-[#7D6330] border-[#C6A96B]/55',
};

export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.08em] leading-snug ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
