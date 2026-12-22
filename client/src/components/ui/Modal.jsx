import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { EASE_PREMIUM } from './MotionPrimitives';

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-xl', children }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mmcg-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#292B29]/30 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className={`relative z-10 max-h-[90dvh] w-full ${maxWidth} overflow-y-auto rounded-[4px] border border-[#EAE8E2] border-t-2 border-t-[#C6A96B] bg-white shadow-[0_24px_64px_rgba(41,43,41,0.14)]`}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#EAE8E2] bg-white px-6 py-5">
              <div>
                <h3 id="mmcg-modal-title" className="font-display text-[1.4rem] font-semibold text-[#263F35]">
                  {title}
                </h3>
                {subtitle && <p className="mt-1 text-sm text-[#666661]">{subtitle}</p>}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#EAE8E2] text-[#666661] transition-colors hover:border-[#C6A96B] hover:bg-[#FAF8F2] hover:text-[#263F35]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
