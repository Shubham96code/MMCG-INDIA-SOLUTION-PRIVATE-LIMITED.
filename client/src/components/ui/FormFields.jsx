import React from 'react';
import { AlertCircle } from 'lucide-react';

const baseControlClasses =
  'w-full min-h-[48px] rounded-[3px] border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-[#292B29] placeholder:text-[#8E8B82] transition-colors duration-150 hover:border-[#C6A96B] focus:border-[#263F35] focus:outline-none focus:ring-1 focus:ring-[#263F35]/20';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[0.82rem] font-medium text-[#9e3535]">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function InputField({
  id,
  name,
  label,
  required,
  hint,
  error,
  className = '',
  inputClassName = '',
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={id} className="mb-1.5 text-[0.82rem] font-semibold uppercase tracking-[0.04em] text-[#263F35]">
        {label}
        {required && (
          <span className="ml-1 text-[#9e3535]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#666661]">
          {hint}
        </span>
      )}
      <input
        id={id}
        name={name || id}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`${baseControlClasses} ${error ? '!border-[#9e3535] !bg-[#fdf6f6]' : ''} ${inputClassName}`}
        {...props}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function SelectField({
  id,
  name,
  label,
  required,
  hint,
  error,
  options = [],
  placeholder = 'Select an option',
  className = '',
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={id} className="mb-1.5 text-[0.82rem] font-semibold uppercase tracking-[0.04em] text-[#263F35]">
        {label}
        {required && (
          <span className="ml-1 text-[#9e3535]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#666661]">
          {hint}
        </span>
      )}
      <select
        id={id}
        name={name || id}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`${baseControlClasses} ${error ? '!border-[#9e3535] !bg-[#fdf6f6]' : ''}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={value} value={value}>
              {optLabel}
            </option>
          );
        })}
      </select>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function TextareaField({
  id,
  name,
  label,
  required,
  hint,
  error,
  rows = 4,
  className = '',
  ...props
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={id} className="mb-1.5 text-[0.82rem] font-semibold uppercase tracking-[0.04em] text-[#263F35]">
        {label}
        {required && (
          <span className="ml-1 text-[#9e3535]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#666661]">
          {hint}
        </span>
      )}
      <textarea
        id={id}
        name={name || id}
        required={required}
        rows={rows}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`${baseControlClasses} resize-y min-h-[112px] ${error ? '!border-[#9e3535] !bg-[#fdf6f6]' : ''}`}
        {...props}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function CheckboxField({ id, name, label, required, error, checked, onChange, onBlur }) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name || id}
          type="checkbox"
          required={required}
          checked={checked}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded-[2px] border-[#DDD9CE]"
        />
        <label htmlFor={id} className="cursor-pointer text-[0.86rem] leading-relaxed text-[#292B29]">
          {label}
          {required && (
            <span className="ml-1 text-[#9e3535]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
