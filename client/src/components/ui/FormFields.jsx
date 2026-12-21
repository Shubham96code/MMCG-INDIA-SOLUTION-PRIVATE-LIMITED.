import React from 'react';
import { AlertCircle } from 'lucide-react';

const baseControlClasses =
  'w-full min-h-[48px] rounded-[11px] border border-white/15 bg-[#0D111E] px-3.5 py-2.5 text-[#F5F4EF] placeholder:text-[#7E8CA0] transition-colors duration-150 hover:border-white/25 focus:border-[#19A987] focus:outline-none focus:ring-2 focus:ring-[#19A987]/25';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[0.82rem] font-medium text-[#FCA5A5]">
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
      <label htmlFor={id} className="mb-1.5 text-[0.875rem] font-medium text-[#F5F4EF]">
        {label}
        {required && (
          <span className="ml-1 text-[#FCA5A5]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#98A6B8]">
          {hint}
        </span>
      )}
      <input
        id={id}
        name={name || id}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`${baseControlClasses} ${error ? '!border-[#f87171] !bg-[#3f1515]/50' : ''} ${inputClassName}`}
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
      <label htmlFor={id} className="mb-1.5 text-[0.875rem] font-medium text-[#F5F4EF]">
        {label}
        {required && (
          <span className="ml-1 text-[#FCA5A5]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#98A6B8]">
          {hint}
        </span>
      )}
      <select
        id={id}
        name={name || id}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`${baseControlClasses} ${error ? '!border-[#f87171] !bg-[#3f1515]/50' : ''}`}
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
      <label htmlFor={id} className="mb-1.5 text-[0.875rem] font-medium text-[#F5F4EF]">
        {label}
        {required && (
          <span className="ml-1 text-[#FCA5A5]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <span id={hintId} className="mb-1.5 text-[0.78rem] text-[#98A6B8]">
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
        className={`${baseControlClasses} resize-y min-h-[112px] ${error ? '!border-[#f87171] !bg-[#3f1515]/50' : ''}`}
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
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-white/25 bg-[#0D111E]"
        />
        <label htmlFor={id} className="cursor-pointer text-[0.86rem] leading-relaxed text-[#D8E0EB]">
          {label}
          {required && (
            <span className="ml-1 text-[#FCA5A5]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
