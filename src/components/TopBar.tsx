import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { APP_NAME, BANNER_DROP } from '../config';
import { useStore } from '../store/AppStore';
import { Icon } from './Icon';
import { Logo } from './Logo';

/** Top bar: logo (tap = home, tap 3x fast = demo drop alert) and the emergency shield. */
export function TopBar() {
  const { showBanner } = useStore();
  const nav = useNavigate();
  const taps = useRef<number[]>([]);
  const onLogo = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 900), now];
    if (taps.current.length >= 3) {
      taps.current = [];
      showBanner(BANNER_DROP);
    }
    nav('/');
  };
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-bg/85 px-5 pb-2 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur">
      <button onClick={onLogo} className="-ml-1 flex min-h-[44px] items-center rounded-xl px-1" aria-label={`${APP_NAME} home`}>
        <Logo height={46} />
      </button>
      <Link to="/emergency" aria-label="Emergency help" className="icon-btn !rounded-full !bg-danger/10 !text-danger ring-1 ring-danger/30">
        <Icon name="shield" />
      </Link>
    </header>
  );
}
