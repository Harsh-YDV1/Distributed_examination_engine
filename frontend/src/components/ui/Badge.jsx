import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  CircleDot,
  Info,
} from 'lucide-react';

const STATUS_ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  neutral: CircleDot,
  info: Info,
};

/**
 * StatusPill / Badge always pairs icon + text + color for WCAG accessibility.
 */
export function StatusPill({
  children,
  variant = 'neutral',
  icon: CustomIcon,
  className = '',
  style,
  ...props
}) {
  const Icon = CustomIcon || STATUS_ICONS[variant] || CircleDot;

  return (
    <span
      className={['pp-pill', `pp-pill-${variant}`, className].filter(Boolean).join(' ')}
      style={style}
      {...props}
    >
      <Icon size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
      <span>{children}</span>
    </span>
  );
}

export const Badge = StatusPill;

export default StatusPill;
