import React from 'react';

export function Card({
  children,
  hover = false,
  padded = true,
  className = '',
  style,
  ...props
}) {
  return (
    <div
      className={[
        'pp-card',
        padded ? 'pp-card-padded' : '',
        hover ? 'pp-card-hover' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', style }) {
  return (
    <div className={['pp-card-header', className].filter(Boolean).join(' ')} style={style}>
      {children}
    </div>
  );
}

export function CardTitle({ children, as: Tag = 'h3', style, className = '' }) {
  return (
    <Tag
      className={className}
      style={{ fontSize: 'var(--text-base)', fontWeight: 700, ...style }}
    >
      {children}
    </Tag>
  );
}

export function CardDescription({ children, style, className = '' }) {
  return (
    <p
      className={className}
      style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px', ...style }}
    >
      {children}
    </p>
  );
}

export default Card;
