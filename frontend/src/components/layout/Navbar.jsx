import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Bell, User, LogOut, Settings, ChevronDown } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { notificationsApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [unread, setUnread] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const prevUnread = useRef(null)

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await notificationsApi.unreadCount()
        const count = data.unread_count
        if (prevUnread.current !== null && count > prevUnread.current) {
          toast('Tienes nuevas notificaciones', {
            icon: '🔔',
            duration: 3000,
          })
        }
        prevUnread.current = count
        setUnread(count)
      } catch {}
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="h-16 glass border-b border-white/10 flex items-center px-4 lg:px-6 gap-4 z-40">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1" />

      <Link
        to="/notifications"
        className="relative p-2 rounded-xl hover:bg-white/10 transition-colors"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-primary-500 rounded-full text-xs flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>

      <div className="relative" ref={userMenuRef}>
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-primary-600 overflow-hidden flex items-center justify-center font-bold text-sm">
            {user?.avatar_url
              ? <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              : user?.first_name?.[0]?.toUpperCase() || 'U'
            }
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-sm font-semibold leading-none">{user?.first_name} {user?.last_name}</div>
            <div className="text-xs text-white/40 mt-0.5 capitalize">{user?.role}</div>
          </div>
          <ChevronDown size={14} className="text-white/40" />
        </button>

        {userMenuOpen && (
          <div className="absolute right-0 top-full mt-2 w-52 card shadow-2xl z-50 animate-fade-in">
            <Link
              to="/profile"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-sm"
              onClick={() => setUserMenuOpen(false)}
            >
              <User size={16} className="text-white/60" />
              Mi perfil
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-sm"
                onClick={() => setUserMenuOpen(false)}
              >
                <Settings size={16} className="text-white/60" />
                Panel Admin
              </Link>
            )}
            <div className="border-t border-white/10 my-1" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors text-sm"
            >
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
