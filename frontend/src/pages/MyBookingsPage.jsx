import { useState, useEffect } from 'react'
import { CalendarDays, List, BookOpen } from 'lucide-react'
import { bookingsApi } from '../services/api'
import BookingCard from '../components/bookings/BookingCard'
import BookingCalendar from '../components/calendar/BookingCalendar'
import Modal from '../components/ui/Modal'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const FILTERS = [
  { value: '', label: 'Todas' },
  { value: 'confirmed', label: 'Confirmadas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'cancelled', label: 'Canceladas' },
  { value: 'completed', label: 'Completadas' },
]

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list')
  const [filter, setFilter] = useState('')
  const [cancelModal, setCancelModal] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelAll, setCancelAll] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const params = { ordering: '-start_time' }
      if (filter) params.status = filter
      const { data } = await bookingsApi.list(params)
      setBookings(Array.isArray(data) ? data : data.results || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { fetchBookings() }, [filter])

  const handleCancel = async () => {
    if (!cancelModal) return
    setCancelling(true)
    try {
      await bookingsApi.cancel(cancelModal.id, {
        reason: cancelReason,
        cancel_all_recurrences: cancelAll,
      })
      toast.success('Reserva cancelada.')
      setCancelModal(null)
      setCancelReason('')
      setCancelAll(false)
      fetchBookings()
    } catch {}
    setCancelling(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Mis Reservas</h1>
          <p className="text-white/40 mt-1">{bookings.length} reservas encontradas</p>
        </div>
        <div className="flex items-center gap-1 glass rounded-xl p-1">
          <button
            onClick={() => setView('list')}
            className={clsx('p-2 rounded-lg transition-colors', view === 'list' ? 'bg-primary-600' : 'hover:bg-white/10')}
          >
            <List size={16} />
          </button>
          <button
            onClick={() => setView('calendar')}
            className={clsx('p-2 rounded-lg transition-colors', view === 'calendar' ? 'bg-primary-600' : 'hover:bg-white/10')}
          >
            <CalendarDays size={16} />
          </button>
        </div>
      </div>

      {/* Status filters */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              filter === value ? 'bg-primary-600 text-white' : 'glass text-white/60 hover:text-white'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-52">
              <div className="h-4 bg-white/5 rounded w-3/4 mb-3" />
              <div className="h-3 bg-white/5 rounded w-1/2 mb-6" />
              <div className="h-3 bg-white/5 rounded w-2/3 mb-2" />
              <div className="h-3 bg-white/5 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No tienes reservas</p>
          <p className="text-sm mt-1">Ve a Recursos para hacer tu primera reserva</p>
        </div>
      ) : view === 'list' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onCancel={(booking) => setCancelModal(booking)}
            />
          ))}
        </div>
      ) : (
        <div className="card">
          <BookingCalendar bookings={bookings} height={600} />
        </div>
      )}

      {/* Cancel confirmation modal */}
      <Modal
        isOpen={!!cancelModal}
        onClose={() => setCancelModal(null)}
        title="Cancelar reserva"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/60 text-sm">
            ¿Seguro que quieres cancelar la reserva de{' '}
            <strong className="text-white">{cancelModal?.resource?.name}</strong>?
          </p>

          {cancelModal?.recurrence !== 'none' && (
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={cancelAll}
                onChange={(e) => setCancelAll(e.target.checked)}
                className="w-4 h-4 rounded accent-primary-500"
              />
              <span className="text-sm text-white/70">
                Cancelar también las reservas recurrentes futuras
              </span>
            </label>
          )}

          <div>
            <label className="block text-sm font-medium text-white/60 mb-1.5">
              Motivo (opcional)
            </label>
            <textarea
              rows={2}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="¿Por qué cancelas?"
              className="input-field resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={() => setCancelModal(null)} className="btn-secondary flex-1">
              Volver
            </button>
            <button onClick={handleCancel} disabled={cancelling} className="btn-danger flex-1">
              {cancelling ? 'Cancelando...' : 'Confirmar cancelación'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
