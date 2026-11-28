import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  type = 'button',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) {
  const variantClass = `pp-btn-${variant}`;
  const sizeClass = size === 'md' ? '' : `pp-btn-${size}`;
  const iconClass = iconOnly ? 'pp-btn-icon' : '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={['pp-btn', variantClass, sizeClass, iconClass, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
