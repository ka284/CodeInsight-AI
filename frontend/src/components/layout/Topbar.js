import React from 'react';
import { Bars3Icon, SunIcon, MoonIcon, BellIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 px-6 flex items-center justify-between bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border flex-shrink-0">
      {/* Left */}
      <button
        onClick={onMenuClick}
        className="btn-ghost p-2"
        aria-label="Toggle sidebar"
      >
        <Bars3Icon className="w-5 h-5" />
      </button>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button onClick={toggle} className="btn-ghost p-2" aria-label="Toggle theme">
          {dark ? <SunIcon className="w-5 h-5 text-yellow-400" /> : <MoonIcon className="w-5 h-5" />}
        </button>

        {/* Notifications (placeholder) */}
        <button className="btn-ghost p-2 relative" aria-label="Notifications">
          <BellIcon className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User avatar + logout */}
        <div className="flex items-center gap-3 ml-2 pl-3 border-l border-gray-200 dark:border-dark-border">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold select-none">
            {(user?.full_name || user?.username || 'U').charAt(0).toUpperCase()}
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
