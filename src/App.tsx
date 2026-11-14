import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './store/AppStore';
import { TopBar } from './components/TopBar';
import { TabBar } from './components/TabBar';
import { NotificationBanner } from './components/NotificationBanner';
import Welcome from './pages/Welcome';
import Feed from './pages/Feed';
import QuestDetail from './pages/QuestDetail';
import Host from './pages/Host';
import Forum from './pages/Forum';
import ForumPostPage from './pages/ForumPost';
import Checkin from './pages/Checkin';
import Passport from './pages/Passport';
import Crew from './pages/Crew';
import Emergency from './pages/Emergency';
import Profile from './pages/Profile';

function Shell() {
  const { state } = useStore();
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!state.user.onboarded) return <Navigate to="/welcome" replace />;
  return (
    <div className="phone">
      <TopBar />
      <main key={loc.pathname} className="animate-pageIn flex-1 pb-32">
        <Outlet />
      </main>
      <TabBar />
      <NotificationBanner />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route element={<Shell />}>
        <Route path="/" element={<Feed />} />
        <Route path="/quest/:id" element={<QuestDetail />} />
        <Route path="/host" element={<Host />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/forum/:id" element={<ForumPostPage />} />
        <Route path="/checkin" element={<Checkin />} />
        <Route path="/passport" element={<Passport />} />
        <Route path="/crew" element={<Crew />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
