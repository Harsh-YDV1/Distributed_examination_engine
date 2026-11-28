import React, { useState, useRef, useId } from 'react';

export function Tooltip({ content, side = 'right', disabled = false, children }) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const tooltipId = useId();

  if (disabled || !content) return children;

  const updatePos = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (side === 'right') {
      setCoords({ top: rect.top + rect.height / 2, left: rect.right + 10 });
    } else if (side === 'bottom') {
      setCoords({ top: rect.bottom + 8, left: rect.left + rect.width / 2 });
    } else {
      setCoords({ top: rect.top - 8, left: rect.left + rect.width / 2 });
    }
  };

  const show = () => {
    updatePos();
    setVisible(true);
  };

  const hide = () => setVisible(false);

  const transformStyle =
    side === 'right'
      ? 'translateY(-50%)'
      : side === 'bottom'
        ? 'translateX(-50%)'
        : 'translate(-50%, -100%)';

  return (
    <span
      ref={triggerRef}
      className="pp-tooltip-wrap"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className="pp-tooltip"
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform: transformStyle,
          }}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
