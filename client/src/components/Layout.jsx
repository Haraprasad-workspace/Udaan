import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Flame,
  CalendarDays,
  LayoutDashboard,
  Ticket,
  QrCode,
  Bell,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Briefcase,
  HandHelping,
  UserCheck,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import ProfileModal from './ProfileModal';
import Toast from './Toast';

const ROLE_META = {
  admin: { label: 'Admin', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: ShieldCheck },
  event_manager: {
    label: 'Event Manager',
    color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    icon: Briefcase,
  },
  volunteer: {
    label: 'Volunteer',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: HandHelping,
  },
  participant: {
    label: 'Participant',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: UserCheck,
  },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!user) return;
    api
      .get('/notifications')
      .then((res) => {
        const unread = (res.data.notifications || []).filter((n) => !n.isRead).length;
        setUnreadCount(unread);
      })
      .catch(() => {});
  }, [user, location.pathname]);

  const navItems = [
    { to: '/events', label: 'Explore Events', icon: CalendarDays, roles: ['all'] },
    {
      to: '/my-registrations',
      label: 'My Passes & Teams',
      icon: Ticket,
      roles: ['participant', 'volunteer', 'event_manager', 'admin'],
    },
    {
      to: '/admin',
      label: 'Admin Dashboard',
      icon: LayoutDashboard,
      roles: ['admin'],
    },
    {
      to: '/manager',
      label: 'Manager Dashboard',
      icon: Briefcase,
      roles: ['event_manager', 'admin'],
    },
    {
      to: '/volunteer',
      label: 'Volunteer Desk',
      icon: HandHelping,
      roles: ['volunteer', 'admin', 'event_manager'],
    },
    {
      to: '/qr-scanner',
      label: 'QR Attendance',
      icon: QrCode,
      roles: ['admin', 'event_manager', 'volunteer'],
    },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount,
      roles: ['participant', 'volunteer', 'event_manager', 'admin'],
    },
  ];

  const visibleNav = navItems.filter(
    (item) => item.roles.includes('all') || (user && item.roles.includes(user.role))
  );

  const roleInfo = user ? ROLE_META[user.role] || ROLE_META.participant : null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-sm shadow-amber-500/30">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">
                UDAAN
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-600 -mt-1">
                Fest &amp; Events
              </span>
            </div>
          </Link>
          <button
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(item.to + '/'));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-amber-50 text-amber-900 border border-amber-200/80 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-amber-600' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500 text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-100">
          {user ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setProfileOpen(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                  title="Edit Profile"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
              {roleInfo && (
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md border ${roleInfo.color}`}
                  >
                    <roleInfo.icon className="w-3 h-3" />
                    {roleInfo.label}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Link
                to="/login"
                className="block w-full text-center py-2 px-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="block w-full text-center py-2 px-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-semibold text-slate-500 hidden sm:block">
              UDAAN 2026 — Annual Tech, Cultural &amp; Management Fest
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <Link
                to="/notifications"
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white" />
                )}
              </Link>
            )}
            {user ? (
              <Link
                to="/events"
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-2xs transition"
              >
                Browse Events
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition"
              >
                Login
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        onSaved={(msg) => {
          setToast(msg);
          setTimeout(() => setToast(''), 3500);
        }}
      />
      <Toast message={toast} />
    </div>
  );
}
