import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  FiGrid,
  FiBook,
  FiCalendar,
  FiCheckSquare,
  FiHelpCircle,
  FiFileText,
  FiBell,
  FiUser,
  FiSettings,
  FiShield,
  FiUsers,
  FiBarChart2,
} from 'react-icons/fi';

const Sidebar = () => {
  const { isAdmin } = useContext(AuthContext);

  const studentNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: FiGrid },
    { label: 'Subjects', path: '/subjects', icon: FiBook },
    { label: 'Study Plan', path: '/study-plan', icon: FiCalendar },
    { label: 'Tasks', path: '/tasks', icon: FiCheckSquare },
    { label: 'AI Quiz', path: '/quiz', icon: FiHelpCircle },
    { label: 'Notes', path: '/notes', icon: FiFileText },
    { label: 'Reminders', path: '/reminders', icon: FiBell },
    { label: 'Calendar', path: '/calendar', icon: FiCalendar },
    { label: 'Profile', path: '/profile', icon: FiUser },
    { label: 'Settings', path: '/settings', icon: FiSettings },
  ];

  const adminNavItems = [
    { label: 'Admin Dashboard', path: '/admin', icon: FiShield },
    { label: 'User Management', path: '/admin/users', icon: FiUsers },
    { label: 'Platform Analytics', path: '/admin/analytics', icon: FiBarChart2 },
    { label: 'Profile', path: '/profile', icon: FiUser },
    { label: 'Settings', path: '/settings', icon: FiSettings },
  ];

  const currentNavItems = isAdmin ? adminNavItems : studentNavItems;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-4 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-4rem)] transition-colors">
      <div className="space-y-6">
        <div>
          <h2 className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
            {isAdmin ? 'Admin Control' : 'Menu'}
          </h2>
          <nav className="space-y-1">
            {currentNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                      isActive
                        ? isAdmin
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-indigo-950/40 border border-indigo-100 dark:border-slate-700/50">
        <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
          {isAdmin ? 'LearnVista Admin Portal' : 'LearnVista AI Companion'}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          {isAdmin
            ? 'Platform management, user accounts & system metrics.'
            : 'Smart study schedule & active recall quiz generator.'}
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
