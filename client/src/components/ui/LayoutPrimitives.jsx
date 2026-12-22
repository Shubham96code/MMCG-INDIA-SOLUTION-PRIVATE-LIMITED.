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
  tone = 'light',
}) {
  const isCentered = align === 'center';
  const isDark = tone === 'dark';

  return (
    <div className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p
          className={`mb-3.5 inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] ${
            isDark ? 'text-[#DFCAA0]' : 'text-[#8A6F36]'
          } ${isCentered ? 'justify-center' : ''}`}
        >
          <span className="h-[1px] w-7 bg-[#C6A96B]" aria-hidden="true" />
          {eyebrow}
          {isCentered && <span className="h-[1px] w-7 bg-[#C6A96B]" aria-hidden="true" />}
        </p>
      )}
      <h2
        className={`text-section ${
          isDark ? 'text-[#FAF8F2]' : 'text-[#263F35]'
        } text-balance`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-[0.98rem] leading-[1.72] text-pretty ${
            isDark ? 'text-[#D6D3CB]' : 'text-[#666661]'
          } ${isCentered ? 'mx-auto max-w-[58ch]' : 'max-w-[58ch]'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
