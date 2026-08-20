import { useState, useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Radio,
  Sparkles,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import BrandLogo from '@/components/BrandLogo';

const NAV_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard, path: '/app/dashboard' },
  { label: 'Explore', icon: Compass, path: '/app/explore' },
  { label: 'Signals', icon: Radio, path: '/app/signals' },
  { label: 'AI Insights', icon: Sparkles, path: '/app/insights' },
];

const WORKSPACE_ITEMS = [
  { label: 'Profile', icon: User, path: '/app/profile' },
  { label: 'Settings', icon: Settings, path: '/app/settings' },
];

function UserMenu() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim() || user?.email || 'User'
    : user?.email || 'User';

  const initials = (profile?.first_name?.[0] ?? '') + (profile?.last_name?.[0] ?? '');
  const avatar = initials.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
        aria-label="User menu"
        aria-expanded={open}
      >
        <div className="w-8 h-8 rounded-full bg-cyan-400/15 border border-cyan-400/20 flex items-center justify-center text-xs font-semibold text-cyan-300">
          {avatar}
        </div>
        <ChevronDown size={14} className={`text-white/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-[#06111c] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="p-4 border-b border-white/5">
            <p className="text-sm font-medium text-white truncate">{displayName}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
          <div className="p-1.5">
            <button
              onClick={() => { setOpen(false); navigate('/app/profile'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
            >
              <User size={16} />
              Profile
            </button>
            <button
              onClick={() => { setOpen(false); navigate('/app/settings'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Settings size={16} />
              Settings
            </button>
          </div>
          <div className="p-1.5 border-t border-white/5">
            <button
              onClick={() => { signOut(); navigate('/'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-300/70 hover:text-red-300 hover:bg-red-400/5 transition-colors"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5">
        <BrandLogo size={28} />
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        <p className="px-3 py-2 text-[10px] tracking-[0.2em] text-white/25 uppercase font-medium">Workspace</p>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-white/[0.08] text-white border border-white/10'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <item.icon size={18} className={active ? 'text-cyan-400' : ''} />
              {item.label}
            </Link>
          );
        })}

        <p className="px-3 py-2 mt-4 text-[10px] tracking-[0.2em] text-white/25 uppercase font-medium">Account</p>
        {WORKSPACE_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-white/[0.08] text-white border border-white/10'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <item.icon size={18} className={active ? 'text-cyan-400' : ''} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User profile at bottom */}
      <div className="p-3 border-t border-white/5">
        <UserMenu />
      </div>
    </div>
  );
}

const PAGE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Overview',
  '/app/explore': 'Explore',
  '/app/signals': 'Signals',
  '/app/insights': 'AI Insights',
  '/app/profile': 'Profile',
  '/app/settings': 'Settings',
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pageTitle = PAGE_TITLES[location.pathname] || 'Workspace';

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-[#03070d] flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-[#06111c]/50 border-r border-white/5 flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[200] md:hidden transition-all duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
        <div
          className={`absolute left-0 top-0 bottom-0 w-72 bg-[#06111c] border-r border-white/10 transition-transform duration-300 ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button
            onClick={() => setDrawerOpen(false)}
            className="absolute top-4 right-4 text-white/50 p-2"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
          <SidebarContent onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-white/5 bg-[#03070d]/80 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDrawerOpen(true)}
              className="md:hidden text-white/60 p-1.5 -ml-1.5 rounded-lg hover:bg-white/5"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-semibold text-white">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-sm text-white/40 hover:text-white/60 transition-colors"
              aria-label="Search"
            >
              <Search size={15} />
              <span className="text-xs">Search…</span>
            </button>
            <button
              className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors relative"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400" />
            </button>
            <div className="hidden md:block">
              <UserMenu />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
