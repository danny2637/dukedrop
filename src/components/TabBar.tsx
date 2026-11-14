import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';

const TABS = [
  { to: '/', label: 'Quests', icon: 'compass', end: true },
  { to: '/forum', label: 'Forum', icon: 'forum' },
  { to: '/checkin', label: 'Check-in', icon: 'heart' },
  { to: '/passport', label: 'Passport', icon: 'passport' },
  { to: '/profile', label: 'Profile', icon: 'user' },
];

export function TabBar() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] px-3 pb-[max(env(safe-area-inset-bottom),10px)]">
      <ul className="flex justify-between rounded-[28px] border border-line bg-surface/95 p-1.5 shadow-soft backdrop-blur">
        {TABS.map((t) => (
          <li key={t.to} className="flex-1">
            <NavLink
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[22px] text-[11px] font-bold transition ${
                  isActive ? 'bg-lav/45 text-ink dark:bg-lav/50' : 'text-muted hover:text-ink'
                }`
              }
            >
              <Icon name={t.icon} size={22} />
              {t.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
