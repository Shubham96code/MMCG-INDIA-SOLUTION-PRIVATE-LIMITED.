import React from 'react';

export function Container({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 ${className}`}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
  accent = 'emerald',
}) {
  const isCentered = align === 'center';
  const dotColor =
    accent === 'blue' ? 'bg-[#3b82f6]' : accent === 'pink' ? 'bg-[#db2777]' : 'bg-[#19A987]';

  return (
    <div className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p
          className={`mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#0f766e] ${
            isCentered ? 'justify-center' : ''
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className="text-section font-semibold text-[#123B45] text-balance">{title}</h2>
      {description && (
        <p className={`mt-4 text-[1rem] leading-[1.65] text-[#718096] text-pretty ${isCentered ? 'mx-auto max-w-[60ch]' : 'max-w-[62ch]'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
