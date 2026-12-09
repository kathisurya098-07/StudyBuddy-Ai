import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import LoadingSpinner from './LoadingSpinner';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Dynamic titles based on route path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Dashboard';
      case '/upload': return 'Upload PDF';
      case '/chat': return 'PDF Chat';
      case '/summarizer': return 'Notes Summarizer';
      case '/quiz': return 'Quiz Generator';
      case '/flashcards': return 'Flashcards';
      case '/planner': return 'Study Planner';
      case '/profile': return 'Profile';
      case '/settings': return 'Settings';
      default: return 'StudyBuddy';
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Section */}
      <div className="flex flex-col min-h-screen md:pl-[260px] transition-all duration-300">
        <Navbar toggleSidebar={toggleSidebar} pageTitle={getPageTitle()} />
        
        {/* Child Router Outlets */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <div className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProtectedRoute;
