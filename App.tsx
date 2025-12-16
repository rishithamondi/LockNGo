import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, ThemeProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import UserDashboard from './pages/user/UserDashboard';
import BookingPage from './pages/user/BookingPage';
import TrackPage from './pages/user/TrackPage';
import AgentDashboard from './pages/agent/AgentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProfilePage from './pages/common/ProfilePage';
import AuthPage from './pages/AuthPage';
import Header from './components/Header';
import Footer from './components/Footer';
import { Role } from './types';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HashRouter>
          <div className="flex flex-col min-h-screen selection:bg-cyan-500/20">
            <Header />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <AppRoutes />
            </main>
            <Footer />
          </div>
        </HashRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={!user ? <LandingPage /> : <Navigate to={getDashboardRoute(user.role)} />} />
      <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to={getDashboardRoute(user.role)} />} />
      
      {/* User Routes */}
      <Route path="/user/dashboard" element={user && user.role === Role.USER ? <UserDashboard /> : <Navigate to="/" />} />
      <Route path="/user/booking" element={user && user.role === Role.USER ? <BookingPage /> : <Navigate to="/" />} />
      <Route path="/user/track/:bookingId" element={user && user.role === Role.USER ? <TrackPage /> : <Navigate to="/" />} />
      <Route path="/user/profile" element={user && user.role === Role.USER ? <ProfilePage /> : <Navigate to="/" />} />

      {/* Agent Routes */}
      <Route path="/agent/dashboard" element={user && user.role === Role.AGENT ? <AgentDashboard /> : <Navigate to="/" />} />
      <Route path="/agent/profile" element={user && user.role === Role.AGENT ? <ProfilePage /> : <Navigate to="/" />} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={user && user.role === Role.ADMIN ? <AdminDashboard /> : <Navigate to="/" />} />
      <Route path="/admin/profile" element={user && user.role === Role.ADMIN ? <ProfilePage /> : <Navigate to="/" />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export const getDashboardRoute = (role: Role) => {
  switch (role) {
    case Role.USER:
      return '/user/dashboard';
    case Role.AGENT:
      return '/agent/dashboard';
    case Role.ADMIN:
      return '/admin/dashboard';
    default:
      return '/';
  }
};

export default App;