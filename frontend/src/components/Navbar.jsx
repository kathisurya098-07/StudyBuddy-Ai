import React from 'react';
import { useAuth } from '../hooks/useAuth';

export const Navbar = ({ toggleSidebar, pageTitle }) => {
  const { user } = useAuth();

  // Helper to extract initials
  const getInitials = (name) => {
    if (!name) return 'SB';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between w-full px-6 py-4 border-b border-border bg-surface/80 backdrop-blur-md">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg md:hidden hover:bg-card/50 text-muted hover:text-text-primary"
        >
          ☰
        </button>
        <h1 className="text-xl font-bold text-text-primary tracking-tight">
          {pageTitle}
        </h1>
      </div>

      {/* User Actions & Avatar */}
      <div className="flex items-center space-x-4">
        {user && (
          <div className="flex items-center space-x-3">
            <span className="hidden sm:inline text-sm font-medium text-muted">
              {user.name}
            </span>
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-white font-bold text-sm shadow-md border border-white/10 select-none">
              {getInitials(user.name)}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
