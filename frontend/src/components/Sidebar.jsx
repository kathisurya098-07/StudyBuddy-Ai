import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Upload PDF', path: '/upload', icon: '📄' },
    { name: 'PDF Chat', path: '/chat', icon: '💬' },
    { name: 'Notes Summarizer', path: '/summarizer', icon: '📝' },
    { name: 'Quiz Generator', path: '/quiz', icon: '🧠' },
    { name: 'Flashcards', path: '/flashcards', icon: '🃏' },
    { name: 'Study Planner', path: '/planner', icon: '📅' },
  ];

  const settingItems = [
    { name: 'Profile', path: '/profile', icon: '👤' },
    { name: 'Settings', path: '/settings', icon: '⚙️' },
  ];

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  const linkClass = ({ isActive }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive
        ? 'bg-primary/10 text-primary border-l-4 border-primary font-semibold'
        : 'text-muted hover:bg-card/50 hover:text-text-primary'
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-card border-r border-border flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* App Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              🎓 StudyBuddy
            </span>
          </div>
          <button className="md:hidden text-muted hover:text-text-primary" onClick={toggleSidebar}>
            ✕
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={linkClass}
              onClick={() => {
                if (window.innerWidth < 768) toggleSidebar();
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm">{item.name}</span>
            </NavLink>
          ))}

          <div className="pt-6 my-4 border-t border-border/50">
            <span className="px-4 text-[11px] font-bold uppercase tracking-wider text-muted/65">
              Account
            </span>
          </div>

          {settingItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={linkClass}
              onClick={() => {
                if (window.innerWidth < 768) toggleSidebar();
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm">{item.name}</span>
            </NavLink>
          ))}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center w-full space-x-3 px-4 py-3 rounded-xl text-error hover:bg-error/10 transition-all duration-200 mt-6"
          >
            <span className="text-lg">🚪</span>
            <span className="text-sm font-semibold">Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
