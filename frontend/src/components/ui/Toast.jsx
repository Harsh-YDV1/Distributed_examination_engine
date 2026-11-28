import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      className="pp-toast-container"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
                ? AlertCircle
                : t.type === 'warning'
                  ? AlertTriangle
                  : Info;

          const color =
            t.type === 'success'
              ? 'var(--status-success-solid)'
              : t.type === 'error'
                ? 'var(--status-danger-solid)'
                : t.type === 'warning'
                  ? 'var(--status-warning-solid)'
                  : 'var(--brand-accent)';

          return (
            <motion.div
              key={t.id}
              className="pp-toast"
              role="status"
              initial={{ opacity: 0, x: 32, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 32, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Icon size={18} aria-hidden="true" style={{ color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 'var(--text-xs)', fontWeight: 500 }}>
                {t.message}
              </span>
              <button
                type="button"
                className="pp-btn pp-btn-ghost pp-btn-sm pp-btn-icon"
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
              <div className="pp-toast-progress" style={{ background: color }} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default ToastContainer;
