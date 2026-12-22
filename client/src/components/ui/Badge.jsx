import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-[#F7F5EF] text-[#252925] border-[#E5E1D8]',
  blue: 'bg-[#F7F5EF] text-[#183B35] border-[#DCD4C0]',
  pink: 'bg-[#F4EFE4] text-[#8A6F36] border-[#DFD2B5]',
  emerald: 'bg-[#EEF2EF] text-[#183B35] border-[#CFDAD3]',
  emeraldSolid: 'bg-[#183B35] text-white border-[#183B35]',
  teal: 'bg-[#183B35] text-[#F7F5EF] border-[#183B35]',
  gold: 'bg-[#F4EFE4] text-[#8A6F36] border-[#C6A96B]/60',
};

export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2 py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-[0.1em] leading-snug ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
