import React from 'react';

export function Skeleton({ width = '100%', height = '16px', radius, style, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={['pp-skeleton', className].filter(Boolean).join(' ')}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export default Skeleton;
