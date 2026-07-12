import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import {
  HomeIcon, FolderIcon, ChatBubbleLeftIcon,
  DocumentTextIcon, ShieldCheckIcon, CodeBracketIcon,
  CpuChipIcon, Cog6ToothIcon, UserCircleIcon,
  CloudArrowUpIcon, BeakerIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import clsx from 'clsx';

const topNavItems = [
  { label: 'Dashboard',  icon: HomeIcon,             to: '/dashboard' },
  { label: 'Upload',     icon: CloudArrowUpIcon,      to: '/upload' },
];

const bottomNavItems = [
  { label: 'Settings',  icon: Cog6ToothIcon,  to: '/settings' },
  { label: 'Profile',   icon: UserCircleIcon, to: '/profile' },
];

export default function Sidebar({ open }) {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={clsx(
          'fixed inset-0 z-20 bg-black/50 lg:hidden transition-opacity duration-200',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      />

      {/* Sidebar panel */}
      <aside
        className={clsx(
          'relative z-30 flex flex-col h-screen bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-dark-border transition-all duration-300',
          open ? 'w-64' : 'w-0 overflow-hidden lg:w-16'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-200 dark:border-dark-border">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <BeakerIcon className="w-5 h-5 text-white" />
          </div>
          {open && (
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">CodeInsight AI</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Engineering Assistant</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {topNavItems.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx('nav-link', isActive ? 'nav-link-active' : 'nav-link-inactive')
              }
              title={!open ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {open && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom nav */}
        <div className="px-3 pb-4 space-y-1 border-t border-gray-200 dark:border-dark-border pt-3">
          {bottomNavItems.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx('nav-link', isActive ? 'nav-link-active' : 'nav-link-inactive')
              }
              title={!open ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {open && <span>{label}</span>}
            </NavLink>
          ))}

          {/* User info */}
          {open && user && (
            <div className="mt-3 px-3 py-2 rounded-xl bg-gray-100 dark:bg-white/5">
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{user.full_name || user.username}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
