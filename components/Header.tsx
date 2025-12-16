import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/AuthContext';
import { Role } from '../types';

const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    return (
    <button
        onClick={toggleTheme}
        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 focus:ring-cyan-500 transition-colors"
        aria-label="Toggle theme"
    >
        {theme === 'light' ? (
        // Moon Icon
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
        ) : (
        // Sun Icon
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
        </svg>
        )}
    </button>
    );
};


const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case Role.USER: return '/user/dashboard';
      case Role.AGENT: return '/agent/dashboard';
      case Role.ADMIN: return '/admin/dashboard';
      default: return '/';
    }
  };

  const getProfilePath = () => {
    if (!user) return '/';
    switch (user.role) {
      case Role.USER: return '/user/profile';
      case Role.AGENT: return '/agent/profile';
      case Role.ADMIN: return '/admin/profile';
      default: return '/';
    }
  };

  return (
    <header className="bg-white/80 dark:bg-slate-900/70 backdrop-blur-sm sticky top-0 z-50 border-b border-slate-200 dark:border-slate-700/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 inline-block mr-2 text-cyan-500 dark:text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" ry="2"></rect><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            Lock<span className="text-cyan-500 dark:text-cyan-400">N</span>Go
          </Link>
          <nav className="flex items-center space-x-2 sm:space-x-4">
            {user ? (
              <>
                <Link to={getDashboardPath()} className="px-3 sm:px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                  Dashboard
                </Link>
                <Link to={getProfilePath()} className="px-3 sm:px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                  Profile
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 bg-transparent border border-cyan-500 dark:border-cyan-400 rounded-md hover:bg-cyan-500 dark:hover:bg-cyan-400 hover:text-white dark:hover:text-slate-900 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 hidden sm:inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  <span>Logout</span>
                </button>
                <ThemeToggle />
              </>
            ) : (
                <div className="flex items-center gap-4">
                    <Link to="/auth" className="px-4 py-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 rounded-md hover:bg-cyan-500/10 transition-colors">
                        Login / Sign Up
                    </Link>
                    <ThemeToggle />
                </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;