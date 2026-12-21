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
    accent === 'lavender' || accent === 'pink' || accent === 'blue'
      ? 'bg-[#A99BFF] shadow-[0_0_10px_rgba(169,155,255,0.8)]'
      : 'bg-[#19A987] shadow-[0_0_10px_rgba(25,169,135,0.85)]';

  return (
    <div className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p
          className={`mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8] ${
            isCentered ? 'justify-center' : ''
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className="text-section font-semibold text-[#F5F4EF] text-balance">{title}</h2>
      {description && (
        <p
          className={`mt-4 text-[1rem] leading-[1.68] text-[#98A6B8] text-pretty ${
            isCentered ? 'mx-auto max-w-[60ch]' : 'max-w-[62ch]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
