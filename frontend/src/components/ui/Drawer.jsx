import React, { useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import Button from './Button';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = '560px',
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pp-overlay"
          style={{ justifyContent: 'flex-end', padding: 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            className="pp-drawer"
            style={{ maxWidth }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pp-modal-header">
              <div style={{ minWidth: 0 }}>
                <h2 id={titleId} style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
                  {title}
                </h2>
                {subtitle && (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {subtitle}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                onClick={onClose}
                aria-label="Close drawer"
              >
                <X size={18} />
              </Button>
            </div>

            <div className="pp-modal-body">{children}</div>

            {footer && <div className="pp-modal-footer">{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Drawer;
