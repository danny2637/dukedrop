import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

/**
 * Full-screen modal (portaled to <body>, uses dynamic viewport height) so nothing,
 * including the tab bar or mobile browser toolbars, can cover its buttons.
 */
export function FullScreen({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('sheet-open');
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('sheet-open');
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] flex justify-center bg-[#1a1020]/50">
      <div className="animate-pageIn flex h-[100dvh] w-full max-w-[430px] flex-col bg-bg">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-[max(env(safe-area-inset-top),16px)]">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button onClick={onClose} className="icon-btn" aria-label="Close"><Icon name="x" size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="border-t border-line bg-bg px-5 pb-[max(env(safe-area-inset-bottom),16px)] pt-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
