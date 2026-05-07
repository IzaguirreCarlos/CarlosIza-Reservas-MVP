import { useState, useEffect } from 'react'
import { Bell, CheckCheck, BellOff } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { notificationsApi } from '../services/api'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [markingAll, setMarkingAll] = useState(false)

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const { data } = await notificationsApi.list()
      setNotifications(Array.isArray(data) ? data : data.results || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const markRead = async (id) => {
    try {
      await notificationsApi.markRead(id)
      setNotifications((prev) =>
        prev.map((n) => n.id === id ? { ...n, is_read: true } : n)
      )
    } catch {}
  }

  const markAllRead = async () => {
    setMarkingAll(true)
    try {
      await notificationsApi.markAllRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      toast.success('Todas las notificaciones marcadas como leídas.')
    } catch {}
    setMarkingAll(false)
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Notificaciones</h1>
          <p className="text-white/40 mt-1">
            {unreadCount > 0 ? `${unreadCount} sin leer` : 'Todo al día'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            disabled={markingAll}
            className="btn-secondary flex items-center gap-2 !py-2 !px-4 text-sm"
          >
            <CheckCheck size={15} />
            {markingAll ? 'Marcando...' : 'Marcar todas como leídas'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-20">
              <div className="h-3 bg-white/5 rounded w-3/4 mb-2" />
              <div className="h-3 bg-white/5 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <BellOff size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Sin notificaciones</p>
          <p className="text-sm mt-1">Aquí aparecerán los avisos sobre tus reservas</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => !n.is_read && markRead(n.id)}
              className={clsx(
                'card cursor-pointer transition-all duration-200 hover:border-white/20',
                !n.is_read && 'border-primary-500/30 bg-primary-950/30'
              )}
            >
              <div className="flex items-start gap-4">
                <div className={clsx(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                  n.is_read ? 'bg-white/5' : 'bg-primary-600/20'
                )}>
                  <Bell size={16} className={n.is_read ? 'text-white/30' : 'text-primary-400'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-sm leading-relaxed', n.is_read ? 'text-white/60' : 'text-white')}>
                    {n.message}
                  </p>
                  <p className="text-xs text-white/30 mt-1">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true, locale: es })}
                  </p>
                </div>
                {!n.is_read && (
                  <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
