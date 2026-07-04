import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Menu,
  Bell,
  Search,
  User,
  ChevronRight,
  Home,
} from 'lucide-react';

interface TopbarProps {
  onMenuClick: () => void;
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

const breadcrumbMap: Record<string, { label: string; parent?: string }> = {
  '/': { label: 'Dashboard' },
  '/rooms': { label: 'Rooms' },
  '/tenants': { label: 'Tenants' },
  '/facilities': { label: 'Facilities' },
  '/payments': { label: 'Payments' },
  '/reports': { label: 'Reports' },
  '/profile': { label: 'Settings' },
};

export default function Topbar({ onMenuClick, onSearch, searchQuery = '' }: TopbarProps) {
  const location = useLocation();
  const { admin } = useAuth();
  const [search, setSearch] = useState(searchQuery);

  const getBreadcrumbs = () => {
    const path = location.pathname;
    const info = breadcrumbMap[path] || { label: path.split('/').pop() || 'Page' };
    return [
      { label: 'Home', path: '/', icon: Home },
      { label: info.label, path },
    ];
  };

  const breadcrumbs = getBreadcrumbs();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    onSearch?.(value);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-slate-700/60">
      <div className="flex items-center justify-between h-full px-4 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>

          <nav className="hidden md:flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.path}>
                {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400" />}
                <Link
                  to={crumb.path}
                  className={`flex items-center gap-1.5 ${
                    index === breadcrumbs.length - 1
                      ? 'text-gray-900 dark:text-white font-semibold'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {crumb.label}
                </Link>
              </React.Fragment>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {onSearch && (
            <div className="hidden md:flex items-center bg-gray-100 dark:bg-slate-800 rounded-xl px-3 py-2 w-64">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-sm w-full text-gray-700 dark:text-gray-200 placeholder-gray-400"
              />
            </div>
          )}

          <button className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-slate-700">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{admin?.name || 'Admin'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Administrator</p>
            </div>
            <Link
              to="/profile"
              className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-semibold text-sm shadow-lg"
            >
              {admin?.name ? admin.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
