import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './store/AppStore';
import { dayKey } from './lib/time';
import { TopBar } from './components/TopBar';
import { TabBar } from './components/TabBar';
import { NotificationBanner } from './components/NotificationBanner';
import { MorningPopup } from './components/MorningPopup';
import Welcome from './pages/Welcome';
import Feed from './pages/Feed';
import DropDetail from './pages/DropDetail';
import Host from './pages/Host';
import Forum from './pages/Forum';
import ForumPostPage from './pages/ForumPost';
import Duke from './pages/Duke';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Emergency from './pages/Emergency';
import Person from './pages/Person';

function Shell() {
  const { account, priv } = useStore();
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!account) return <Navigate to="/welcome" replace />;
  const today = dayKey();
  const showMorning = !priv.checkins[today] && priv.popupDay !== today && loc.pathname !== '/duke';
  return (
    <div className="phone">
      <TopBar />
      <main key={loc.pathname} className="animate-pageIn flex-1 pb-32">
        <Outlet />
      </main>
      <TabBar />
      <NotificationBanner />
      {showMorning && <MorningPopup />}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route element={<Shell />}>
        <Route path="/" element={<Feed />} />
        <Route path="/drop/:id" element={<DropDetail />} />
        <Route path="/host" element={<Host />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/forum/:id" element={<ForumPostPage />} />
        <Route path="/duke" element={<Duke />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/u/:id" element={<Person />} />
        <Route path="/quest/:id" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
