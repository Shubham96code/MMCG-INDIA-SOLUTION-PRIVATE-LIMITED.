import React from 'react';

export function Container({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10 ${className}`}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
  indexLabel,
  tone = 'light',
}) {
  const isCentered = align === 'center';
  const isDark = tone === 'dark';

  return (
    <div className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <p
          className={`font-mono-spec mb-3.5 inline-flex items-center gap-2.5 ${
            isDark ? 'text-[#DFCAA0]' : 'text-[#8A6F36]'
          } ${isCentered ? 'justify-center' : ''}`}
        >
          {indexLabel && <span className="text-[#C6A96B]">[{indexLabel}]</span>}
          <span className="h-[1px] w-6 bg-[#C6A96B]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </p>
      )}
      <h2
        className={`text-section font-medium ${
          isDark ? 'text-[#F7F5EF]' : 'text-[#252925]'
        } text-balance`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-[0.96rem] leading-[1.68] text-pretty ${
            isDark ? 'text-[#D6D3CB]' : 'text-[#636762]'
          } ${isCentered ? 'mx-auto max-w-[58ch]' : 'max-w-[58ch]'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
