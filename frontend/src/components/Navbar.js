import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { BookOpen, LogOut, LayoutDashboard, FileText } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center space-x-2" data-testid="nav-logo">
            <BookOpen className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-semibold text-gray-900">NotesApp</span>
          </Link>

          {user && (
            <div className="flex items-center space-x-4">
              <Link to="/dashboard">
                <Button
                  variant={isActive('/dashboard') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                  data-testid="nav-dashboard-btn"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link to="/notes">
                <Button
                  variant={isActive('/notes') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                  data-testid="nav-notes-btn"
                >
                  <FileText className="h-4 w-4" />
                  Notes
                </Button>
              </Link>
              <div className="flex items-center space-x-3 pl-4 border-l border-gray-300">
                <span className="text-sm text-gray-700" data-testid="nav-user-name">{user.name}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2"
                  data-testid="nav-logout-btn"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;