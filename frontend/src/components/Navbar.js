import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, LogOut, LayoutDashboard, Trophy, AlertTriangle } from 'lucide-react';
import { isAuthenticated, logout, getUser } from '../lib/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const authenticated = isAuthenticated();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link 
            to="/" 
            className="flex items-center gap-2 font-bold text-xl text-slate-900 hover:text-orange-500 transition-colors"
            data-testid="navbar-logo"
          >
            <MapPin className="w-6 h-6 text-orange-500" />
            <span className="font-['Work_Sans']">RoadRakshaka</span>
          </Link>

          <div className="flex items-center gap-4">
            {authenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-medium transition-colors"
                  data-testid="nav-dashboard"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                <Link
                  to="/report"
                  className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-medium transition-colors"
                  data-testid="nav-report-issue"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span className="hidden sm:inline">Report Issue</span>
                </Link>
                <Link
                  to="/leaderboard"
                  className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-medium transition-colors"
                  data-testid="nav-leaderboard"
                >
                  <Trophy className="w-4 h-4" />
                  <span className="hidden sm:inline">Leaderboard</span>
                </Link>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                  <div className="hidden md:block text-right">
                    <p className="text-sm font-medium text-slate-900" data-testid="user-name">{user?.name}</p>
                    <p className="text-xs text-orange-500 font-semibold" data-testid="user-points">{user?.points || 0} points</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 h-10 bg-slate-900 text-white hover:bg-slate-800 rounded-md font-medium transition-all active:scale-95"
                    data-testid="logout-button"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/issues"
                  className="text-slate-700 hover:text-slate-900 font-medium transition-colors"
                  data-testid="nav-view-issues"
                >
                  View Issues
                </Link>
                <Link
                  to="/login"
                  className="px-6 h-10 flex items-center bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 rounded-md font-medium transition-all"
                  data-testid="nav-login"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-6 h-10 flex items-center bg-slate-900 text-white hover:bg-slate-800 rounded-md font-medium transition-all active:scale-95"
                  data-testid="nav-register"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
