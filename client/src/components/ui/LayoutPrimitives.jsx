import React from 'react';

export function Container({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 ${className}`}>{children}</div>;
}

export function Section({ children, className = '', id }) {
  return (
    <section id={id} className={`py-16 lg:py-20 ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
  accent = 'gold',
}) {
  const isCentered = align === 'center';
  const dotColor =
    accent === 'emerald'
      ? 'bg-[#183B35]'
      : accent === 'blue'
      ? 'bg-[#1E3A5F]'
      : accent === 'pink'
      ? 'bg-[#8B2E4D]'
      : 'bg-[#C6A96B]';

  return (
    <div className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p
          className={`mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330] ${
            isCentered ? 'justify-center' : ''
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className="text-section font-semibold text-[#183B35] text-balance">{title}</h2>
      {description && (
        <p className={`mt-4 text-[1rem] leading-[1.65] text-[#5D645F] text-pretty ${isCentered ? 'mx-auto max-w-[60ch]' : 'max-w-[62ch]'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
