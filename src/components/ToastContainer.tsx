'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useUIStore } from '@/store/uiStore';

export default function ToastContainer() {
  const { toasts } = useUIStore();

  return (
    <div style={{
      position: 'fixed',
      bottom: 'calc(var(--mobile-nav-h, 72px) + 12px)',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 9990,
      display: 'flex',
      flexDirection: 'column-reverse',
      gap: 8,
      alignItems: 'center',
      pointerEvents: 'none',
    }}>
      <AnimatePresence>
        {toasts.map((toast) => {
          const isSuccess = toast.icon === '✓' || toast.icon === '★' || toast.icon === '♥';
          const isError = toast.icon === '✕' || toast.icon === '⚠';
          const accent = isError ? 'var(--blush)' : isSuccess ? 'var(--sage)' : 'rgba(255,255,255,0.3)';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '13px 20px 13px 16px',
                background: '#111',
                border: '1px solid rgba(255,255,255,0.08)',
                borderLeft: `3px solid ${accent}`,
                color: 'var(--white)',
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                fontWeight: 400,
                letterSpacing: '0.03em',
                minWidth: 240,
                maxWidth: 380,
                boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              <span style={{ fontSize: 15, color: accent, flexShrink: 0 }}>{toast.icon}</span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{toast.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
