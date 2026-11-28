import React, { useId } from 'react';

export function Field({ label, htmlFor, hint, error, children, style }) {
  return (
    <div className="pp-field" style={style}>
      {label && (
        <label className="pp-label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {hint && !error && <span className="pp-field-hint">{hint}</span>}
      {error && (
        <span className="pp-field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export function Input({
  id,
  label,
  hint,
  error,
  leftIcon,
  rightSlot,
  className = '',
  style,
  ...props
}) {
  const autoId = useId();
  const inputId = id || autoId;

  const inputEl = (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      {leftIcon && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '12px',
            color: 'var(--text-muted)',
            display: 'inline-flex',
            pointerEvents: 'none',
          }}
        >
          {leftIcon}
        </span>
      )}
      <input
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        className={['pp-input', className].filter(Boolean).join(' ')}
        style={{
          paddingLeft: leftIcon ? '38px' : undefined,
          paddingRight: rightSlot ? '40px' : undefined,
          ...style,
        }}
        {...props}
      />
      {rightSlot && (
        <div
          style={{
            position: 'absolute',
            right: '6px',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          {rightSlot}
        </div>
      )}
    </div>
  );

  if (!label && !hint && !error) return inputEl;

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error}>
      {inputEl}
    </Field>
  );
}

export function Textarea({ id, label, hint, error, className = '', ...props }) {
  const autoId = useId();
  const inputId = id || autoId;

  const el = (
    <textarea
      id={inputId}
      aria-invalid={error ? 'true' : undefined}
      className={['pp-textarea', className].filter(Boolean).join(' ')}
      {...props}
    />
  );

  if (!label && !hint && !error) return el;

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error}>
      {el}
    </Field>
  );
}

export function Select({ id, label, hint, error, className = '', children, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;

  const el = (
    <select
      id={inputId}
      aria-invalid={error ? 'true' : undefined}
      className={['pp-select', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </select>
  );

  if (!label && !hint && !error) return el;

  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error}>
      {el}
    </Field>
  );
}

export default Input;
