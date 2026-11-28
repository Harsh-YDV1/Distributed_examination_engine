import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="pp-empty">
      {Icon && (
        <div className="pp-empty-icon" aria-hidden="true">
          <Icon size={26} />
        </div>
      )}
      <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{title}</h3>
      {description && (
        <p style={{ fontSize: 'var(--text-sm)', maxWidth: '420px', color: 'var(--text-muted)' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 'var(--space-1)' }}>{action}</div>}
    </div>
  );
}

export default EmptyState;
