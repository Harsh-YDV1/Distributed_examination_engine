import React from 'react';

export function Table({ children, className = '', ariaLabel }) {
  return (
    <div className="pp-table-wrap">
      <table className={['pp-table', className].filter(Boolean).join(' ')} aria-label={ariaLabel}>
        {children}
      </table>
    </div>
  );
}

export default Table;
