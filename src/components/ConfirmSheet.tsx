import { Sheet } from './Sheet';

/** "Are you sure?" bottom sheet for take-downs. */
export function ConfirmSheet({ open, onClose, title, body, confirmLabel, onConfirm }: { open: boolean; onClose: () => void; title: string; body: string; confirmLabel: string; onConfirm: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="text-muted">{body}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" className="btn-ghost" onClick={onClose}>Keep it</button>
        <button type="button" className="btn bg-danger text-white" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Sheet>
  );
}
