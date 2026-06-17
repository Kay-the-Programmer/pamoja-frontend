import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardPlus,
  Wallet,
  Repeat,
  ScrollText,
  Scale,
  History,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  ChevronDown,
  CircleUser,
  PiggyBank,
  ShieldCheck,
  Plus,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useGroups, useNotifications } from '../lib/hooks';

const groupNav = (id: string) => [
  { to: `/groups/${id}`, label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: `/groups/${id}/members`, label: 'Members', icon: Users },
  { to: `/groups/${id}/contributions/record`, label: 'Record contribution', icon: ClipboardPlus },
  { to: `/groups/${id}/contributions/mine`, label: 'My contributions', icon: Wallet },
  { to: `/groups/${id}/payouts`, label: 'Payouts', icon: Repeat },
  { to: `/groups/${id}/ledger`, label: 'Ledger', icon: ScrollText },
  { to: `/groups/${id}/disputes`, label: 'Disputes', icon: Scale },
  { to: `/groups/${id}/activity`, label: 'Activity', icon: History },
  { to: `/groups/${id}/reports`, label: 'Reports', icon: BarChart3 },
  { to: `/groups/${id}/settings`, label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: groups } = useGroups();
  const { data: notif } = useNotifications();
  const [sheetOpen, setSheetOpen] = useState(false);

  const nav = id ? groupNav(id) : [];

  // Close the mobile "More" sheet on navigation.
  useEffect(() => setSheetOpen(false), [location.pathname]);

  const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  // ----- Mobile bottom-tab destinations -----
  const tabClass = (active: boolean) =>
    `tap flex flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium ${
      active ? 'text-brand-700' : 'text-gray-400'
    }`;

  const bottomTabs = id
    ? [
        { to: `/groups/${id}`, label: 'Home', icon: LayoutDashboard, end: true },
        { to: `/groups/${id}/members`, label: 'Members', icon: Users },
        { to: `/groups/${id}/contributions/record`, label: 'Record', icon: Plus, accent: true },
        { to: `/groups/${id}/payouts`, label: 'Payouts', icon: Repeat },
      ]
    : [
        { to: '/groups', label: 'Groups', icon: PiggyBank, end: true },
        { to: '/notifications', label: 'Alerts', icon: Bell },
        ...(user?.isSuperAdmin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
        { to: '/profile', label: 'Profile', icon: CircleUser },
      ];

  const isActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <div className="min-h-screen">
      {/* ---- Top app bar ---- */}
      <header className="sticky top-0 z-30 border-b border-gray-200/70 bg-white/85 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/groups" className="flex items-center gap-2 font-semibold text-gray-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <PiggyBank className="h-5 w-5" />
            </span>
            <span className="hidden sm:inline">
              Chilimba<span className="text-gray-400"> Digital</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Desktop-only group switcher */}
            <div className="relative hidden sm:block">
              <select
                className="input max-w-[190px] appearance-none py-1.5 pr-8"
                value={id || ''}
                onChange={(e) => e.target.value && navigate(`/groups/${e.target.value}`)}
              >
                <option value="">Switch group…</option>
                {groups?.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>

            {user?.isSuperAdmin && (
              <Link
                to="/admin"
                className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 sm:inline-flex"
                title="Platform admin"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}

            <Link to="/notifications" className="tap relative rounded-lg p-2 text-gray-600 hover:bg-gray-100" title="Notifications">
              <Bell className="h-5 w-5" />
              {notif && notif.unread > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {notif.unread}
                </span>
              )}
            </Link>

            {/* Desktop profile + sign out */}
            <Link to="/profile" className="hidden items-center gap-2 rounded-lg p-1.5 text-sm text-gray-700 hover:bg-gray-100 sm:flex" title="Profile">
              <CircleUser className="h-5 w-5 text-gray-500" />
              <span className="hidden max-w-[120px] truncate md:inline">{user?.name}</span>
            </Link>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="hidden rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 sm:block"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ---- Body ---- */}
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        {id && (
          <aside className="hidden w-56 shrink-0 md:block">
            <nav className="sticky top-20 space-y-1">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={sidebarLinkClass}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        )}
        <main key={location.pathname} className="page-enter min-w-0 flex-1 pb-28 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* ---- Mobile bottom tab bar ---- */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/70 bg-white/90 pb-safe backdrop-blur md:hidden">
        <div className="flex items-stretch">
          {bottomTabs.map((t) => {
            const active = isActive(t.to, t.end);
            const accent = 'accent' in t && t.accent;
            return (
              <Link key={t.to} to={t.to} className={tabClass(active)}>
                {accent ? (
                  <span className="-mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm">
                    <t.icon className="h-5 w-5" />
                  </span>
                ) : (
                  <t.icon className="h-[22px] w-[22px]" />
                )}
                {t.label}
              </Link>
            );
          })}
          {id && (
            <button onClick={() => setSheetOpen(true)} className={tabClass(false)}>
              <MoreHorizontal className="h-[22px] w-[22px]" />
              More
            </button>
          )}
        </div>
      </nav>

      {/* ---- Mobile "More" sheet ---- */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/30 animate-fade-in" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-safe shadow-pop animate-fade-in">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-200" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="section-title">Menu</h3>
              <button onClick={() => setSheetOpen(false)} className="tap rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            {groups && groups.length > 1 && (
              <div className="relative mb-3">
                <select
                  className="input appearance-none py-2 pr-8"
                  value={id || ''}
                  onChange={(e) => e.target.value && navigate(`/groups/${e.target.value}`)}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive: a }) =>
                    `tap flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center text-xs font-medium ${
                      a ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600'
                    }`
                  }
                >
                  <item.icon className="h-5 w-5" />
                  <span className="leading-tight">{item.label}</span>
                </NavLink>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
              <Link to="/profile" className="btn-secondary justify-start">
                <CircleUser className="h-4 w-4" /> Profile
              </Link>
              {user?.isSuperAdmin && (
                <Link to="/admin" className="btn-secondary justify-start">
                  <ShieldCheck className="h-4 w-4" /> Admin
                </Link>
              )}
              <button onClick={() => { logout(); navigate('/login'); }} className="btn-secondary col-span-2 justify-start text-red-600">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
