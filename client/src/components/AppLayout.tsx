import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Flame,
  Plus,
  Users,
  Bell,
  User as UserIcon,
  Settings,
  Sun,
  Moon,
  LogOut,
  Wifi,
  WifiOff,
  Radio,
} from 'lucide-react';
import { Logo } from './Logo';
import { Avatar } from './Avatar';
import { AnimatedBackground } from './AnimatedBackground';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { connected, onlineUsers, unreadNotifications } = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of TOGO.', 'info');
    navigate('/login');
  };

  const navItems = [
    { to: '/feed', label: 'Pulse Feed', icon: Flame },
    { to: '/create', label: 'Create Post', icon: Plus },
    { to: '/users', label: 'People Nearby', icon: Users },
    {
      to: '/notifications',
      label: 'Activity',
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    { to: '/profile', label: 'Profile', icon: UserIcon },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen relative text-[#1A0B2E] dark:text-purple-50">
      <AnimatedBackground variant="app" />

      {/* Mobile Top Glass Bar */}
      <header className="md:hidden sticky top-0 z-30 togo-glass border-b border-purple-200/60 dark:border-purple-500/20 px-4 h-15 flex items-center justify-between">
        <Link to="/feed" className="py-1">
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/users"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
              connected
                ? 'bg-purple-500/10 border-purple-400/30 text-purple-800 dark:text-purple-200'
                : 'bg-rose-500/10 border-rose-400/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            {connected ? (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            <span>{onlineUsers.length} live</span>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/70 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-500/20 text-purple-800 dark:text-purple-200 togo-btn"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link
            to="/settings"
            className="p-2 rounded-xl bg-white/70 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-500/20 text-purple-800 dark:text-purple-200 togo-btn"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex justify-center md:px-4 lg:px-6">
        {/* Desktop Floating Navigation Dock */}
        <aside className="hidden md:flex flex-col justify-between w-68 shrink-0 sticky top-0 h-screen py-5 pr-4">
          <div className="togo-card rounded-3xl p-4 space-y-5">
            <div className="flex items-center justify-between px-1">
              <Link to="/feed">
                <Logo size="md" showTagline />
              </Link>
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `group relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'togo-gradient-primary text-white shadow-lg shadow-rose-600/20 dark:shadow-purple-950/60'
                          : 'text-purple-950/70 dark:text-purple-200/75 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 hover:text-[#1A0B2E] dark:hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110 ${
                              isActive ? 'text-white' : 'text-purple-600 dark:text-purple-300'
                            }`}
                          />
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                              isActive
                                ? 'bg-white/25 text-white'
                                : 'togo-gradient-primary text-white shadow-sm'
                            }`}
                          >
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 mt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-semibold px-3 py-2.5 rounded-2xl togo-card text-purple-950 dark:text-purple-100 hover:border-rose-400/50 transition-all togo-btn"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-300" /> Light Theme
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-purple-700" /> Dark Theme
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2.5 rounded-2xl togo-card text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-all togo-btn"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {user && (
              <Link
                to="/profile"
                className="flex items-center gap-3 p-3 rounded-3xl togo-card hover:border-rose-400/50 dark:hover:border-purple-400/40 transition-all group"
              >
                <Avatar
                  name={user.full_name}
                  src={user.profile_image}
                  size="sm"
                  isOnline={connected}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                    {user.full_name}
                  </p>
                  <p className="text-xs text-purple-900/55 dark:text-purple-300/65 truncate">
                    @{user.username}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content Column */}
        <main className="flex-1 min-w-0 max-w-2xl px-3 sm:px-5 py-5 sm:py-6 pb-28 md:pb-12">
          <div key={location.pathname} className="togo-page-enter">
            {children}
          </div>
        </main>

        {/* Desktop Right Sidebar — TOGO Live Radar */}
        <aside className="hidden xl:flex flex-col w-76 shrink-0 sticky top-0 h-screen py-5 pl-4 space-y-4">
          <div className="togo-card rounded-3xl p-4.5">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  {connected && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                      connected ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                  />
                </span>
                <h3 className="text-sm font-display font-bold">Active on Wi-Fi</h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-500/12 dark:bg-purple-400/15 text-purple-700 dark:text-purple-200 border border-purple-400/20">
                {onlineUsers.length}
              </span>
            </div>

            {onlineUsers.length === 0 ? (
              <p className="text-xs text-purple-900/60 dark:text-purple-200/60 py-3 text-center">
                Scanning for nearby members...
              </p>
            ) : (
              <ul className="space-y-2 max-h-76 overflow-y-auto pr-1">
                {onlineUsers.map((onlineUser) => (
                  <li key={onlineUser.id}>
                    <Link
                      to={`/users/${onlineUser.id}`}
                      className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-purple-500/10 dark:hover:bg-purple-400/10 transition-colors group"
                    >
                      <Avatar
                        name={onlineUser.full_name}
                        src={onlineUser.profile_image}
                        size="sm"
                        isOnline={true}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                          {onlineUser.full_name}
                        </p>
                        <p className="text-xs text-purple-900/55 dark:text-purple-300/60 truncate">
                          @{onlineUser.username}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <Link
              to="/users"
              className="mt-3.5 block text-center text-xs font-bold text-rose-600 dark:text-purple-300 hover:text-purple-700 dark:hover:text-rose-300 pt-3 border-t border-purple-200/60 dark:border-purple-500/20 transition-colors"
            >
              Explore all members →
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-[#2E1065] via-[#4C0519] to-[#1A0B2E] text-white shadow-xl shadow-purple-950/30 border border-purple-300/20">
            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-rose-500/25 blur-2xl pointer-events-none" />
            <div className="relative flex items-center gap-2 text-rose-200 font-display font-bold text-sm">
              <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>TOGO Local Pulse</span>
            </div>
            <p className="relative text-xs text-purple-100/80 mt-2 leading-relaxed">
              Connected over local Wi-Fi &amp; hotspot. Zero cloud dependency — every post, photo,
              and reaction travels directly across your space.
            </p>
            <div className="relative mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-purple-200/80">
              <span className="inline-flex items-center gap-1.5">
                {connected ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-rose-400" />}
                {connected ? 'Socket Live' : 'Reconnecting'}
              </span>
              <span className="text-rose-300">LAN Instant</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Floating Dock Navigation */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-30 togo-glass border border-purple-300/40 dark:border-purple-400/25 rounded-3xl px-2 py-1.5 shadow-2xl shadow-purple-950/25 flex items-center justify-around">
        {[
          { to: '/feed', label: 'Feed', icon: Flame },
          { to: '/users', label: 'People', icon: Users },
          { to: '/create', label: 'Post', icon: Plus, primary: true },
          {
            to: '/notifications',
            label: 'Alerts',
            icon: Bell,
            badge: unreadNotifications > 0 ? unreadNotifications : undefined,
          },
          { to: '/profile', label: 'Profile', icon: UserIcon },
        ].map((item) => {
          const Icon = item.icon;
          if (item.primary) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label="Create Post"
                className="relative -mt-6 w-12 h-12 rounded-2xl togo-gradient-primary text-white flex items-center justify-center shadow-lg shadow-rose-600/35 ring-4 ring-white/80 dark:ring-[#120720] togo-btn"
              >
                <Icon className="w-6 h-6" />
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl text-[11px] font-semibold transition-all ${
                  isActive
                    ? 'text-rose-600 dark:text-rose-300'
                    : 'text-purple-900/60 dark:text-purple-200/60'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute top-0.5 right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full togo-gradient-primary text-white text-[10px] font-bold">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
