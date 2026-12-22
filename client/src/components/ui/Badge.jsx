import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-[#F7F5EF] text-[#252925] border-[#E5E1D8]',
  ivory: 'bg-[#F7F5EF] text-[#183B35] border-[#E5E1D8]',
  gold: 'bg-[#F6F0E2] text-[#7C6330] border-[#E4D3AA]',
  forest: 'bg-[#183B35] text-white border-[#183B35]',
  blue: 'bg-[#EEF3F7] text-[#1E3A5F] border-[#D6E1EA]',
  pink: 'bg-[#F8EFF2] text-[#8B2E4D] border-[#EAD2DA]',
  emerald: 'bg-[#E6F4F0] text-[#183B35] border-[#C6E2DA]',
  emeraldSolid: 'bg-[#183B35] text-white border-[#183B35]',
  teal: 'bg-[#183B35] text-white border-[#183B35]',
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
