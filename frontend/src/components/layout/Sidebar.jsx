import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, Dumbbell, BookOpen,
  Settings, X, Zap
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import clsx from 'clsx'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resources', icon: Dumbbell, label: 'Recursos' },
  { to: '/my-bookings', icon: BookOpen, label: 'Mis Reservas' },
]

const adminItems = [
  { to: '/admin', icon: Settings, label: 'Panel Admin' },
]

export default function Sidebar({ open, onClose }) {
  const user = useAuthStore((s) => s.user)

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed lg:static inset-y-0 left-0 z-50 w-64 glass border-r border-white/10',
          'flex flex-col transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg">CarlosIza Reservas</span>
          </Link>
          <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-white/30 uppercase tracking-wider px-3 mb-3">
            Principal
          </div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-primary-600/20 text-primary-300 border border-primary-500/20'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="text-xs font-semibold text-white/30 uppercase tracking-wider px-3 mb-3 mt-6">
                Administración
              </div>
              {adminItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary-600/20 text-primary-300 border border-primary-500/20'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                    )
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Bottom user info */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
            <div className="w-9 h-9 rounded-xl bg-primary-600/30 border border-primary-500/30 overflow-hidden flex items-center justify-center font-bold text-primary-300">
              {user?.avatar_url
                ? <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                : user?.first_name?.[0]?.toUpperCase()
              }
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{user?.first_name} {user?.last_name}</div>
              <div className="text-xs text-white/30 truncate">{user?.email}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
