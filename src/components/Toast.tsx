import React, { useEffect } from 'react';

interface ToastProps {
  visible: boolean;
  message: string;
  closeLabel: string;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ visible, message, closeLabel, onClose }) => {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 inline-flex items-center justify-between sm:justify-start gap-gutter-sm px-4 py-3 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-secondary/40 text-light-on-surface dark:text-dark-on-surface shadow-lg"
    >
      <div className="flex items-center gap-gutter-sm min-w-0">
        <span
          className="material-symbols-outlined text-[20px] text-secondary shrink-0"
          style={{ fontVariationSettings: "'FILL' 1" }}
          aria-hidden="true"
        >
          check_circle
        </span>
        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
          {message}
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="ml-2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer shrink-0"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
};
