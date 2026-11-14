import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '../config';
import { useStore } from '../store/AppStore';
import { Icon, Paw } from './Icon';

/** Top bar: app name (tap 3× = hidden quest-drop demo trigger) and the emergency shield. */
export function TopBar() {
  const { showDrop } = useStore();
  const taps = useRef<number[]>([]);
  const onNameTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 900), now];
    if (taps.current.length >= 3) {
      taps.current = [];
      showDrop();
    }
  };
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-bg/85 px-5 pb-2 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur">
      <button onClick={onNameTap} className="-ml-1 flex min-h-[44px] items-center gap-2 rounded-xl px-1 select-none" aria-label={APP_NAME}>
        <Paw size={30} />
        <span className="font-pixel text-xl font-semibold tracking-wide text-ink">{APP_NAME}</span>
      </button>
      <Link to="/emergency" aria-label="Emergency help" className="icon-btn !rounded-full !bg-danger/10 !text-danger ring-1 ring-danger/30">
        <Icon name="shield" />
      </Link>
    </header>
  );
}
