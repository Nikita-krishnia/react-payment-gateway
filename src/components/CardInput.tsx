import type { ReactNode, RefObject } from 'react';

interface CardInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  placeholder?: string;
  type?: string;
  inputMode?: 'text' | 'numeric' | 'decimal';
  autoComplete?: string;
  maxLength?: number;
  disabled?: boolean;
  badge?: ReactNode;
  inputRef?: RefObject<HTMLInputElement | null>;
}

/**
 * Reusable accessible form input with visible label, optional right-side badge,
 * and an error message linked via aria-describedby.
 */
export function CardInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  type = 'text',
  inputMode = 'text',
  autoComplete,
  maxLength,
  disabled = false,
  badge,
  inputRef,
}: CardInputProps) {
  const errorId = `${id}-error`;

  return (
    <div className="form-field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>

      <div className={`input-wrapper ${error ? 'has-error' : ''}`}>
        <input
          ref={inputRef}
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="text-input"
        />
        {badge && <div className="input-badge">{badge}</div>}
      </div>

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

