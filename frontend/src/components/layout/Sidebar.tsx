import { LayoutDashboard, Settings, ShieldCheck, UserCircle, Users, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { RoleBadge } from '@/components/common/StatusBadge';
import { useAuth } from '@/features/auth/context/AuthContext';
import { canAccessDirectory } from '@/features/users/utils/userPermissions';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const showAdminRoutes = canAccessDirectory(user);

  const navItems = [
    ...(showAdminRoutes
      ? [
          { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
          { to: '/users', label: 'Users', icon: Users, end: false },
        ]
      : []),
    { to: '/profile', label: 'My Profile', icon: UserCircle, end: true },
    { to: '/settings', label: 'Settings', icon: Settings, end: true },
  ];

  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Primary navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-slate-950 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800">
          <NavLink
            to={showAdminRoutes ? '/' : '/profile'}
            onClick={onClose}
            className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-slate-100"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm">UserAdmin</span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider text-slate-400 uppercase dark:text-slate-500">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800/80 dark:text-slate-100'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {user ? (
          <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {user.name}
                </p>
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
}
