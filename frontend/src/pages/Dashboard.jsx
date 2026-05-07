import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays, BookOpen, TrendingUp, Clock, ArrowRight, Plus } from 'lucide-react'
import { format, isToday, isTomorrow } from 'date-fns'
import { es } from 'date-fns/locale'
import useAuthStore from '../store/authStore'
import { bookingsApi } from '../services/api'
import BookingCalendar from '../components/calendar/BookingCalendar'
import Modal from '../components/ui/Modal'
import BookingForm from '../components/bookings/BookingForm'
import clsx from 'clsx'

const STATUS_COLORS = {
  confirmed: 'text-primary-400',
  pending: 'text-amber-400',
  cancelled: 'text-red-400',
  completed: 'text-emerald-400',
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr)
  if (isToday(d)) return 'Hoy'
  if (isTomorrow(d)) return 'Mañana'
  return format(d, "EEEE d 'de' MMMM", { locale: es })
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingModal, setBookingModal] = useState(false)
  const [initialSlot, setInitialSlot] = useState({})

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const today = format(new Date(), 'yyyy-MM-dd')
      const endDate = format(new Date(Date.now() + 30 * 86400000), 'yyyy-MM-dd')
      const { data } = await bookingsApi.calendar({ start: today, end: endDate })
      setBookings(Array.isArray(data) ? data : data.results || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { fetchBookings() }, [])

  const upcoming = bookings
    .filter((b) => new Date(b.start_time) >= new Date() && b.status !== 'cancelled')
    .slice(0, 4)

  const handleDateSelect = (slot) => {
    setInitialSlot(slot)
    setBookingModal(true)
  }

  const statCards = [
    { label: 'Próximas reservas', value: upcoming.length, icon: CalendarDays, color: 'text-primary-400' },
    { label: 'Total este mes', value: bookings.length, icon: BookOpen, color: 'text-emerald-400' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">
            Hola, {user?.first_name} 👋
          </h1>
          <p className="text-white/40 mt-1">
            {format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
          </p>
        </div>
        <button
          onClick={() => setBookingModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Nueva reserva
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-white/50">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <div className="text-3xl font-black">{loading ? '—' : value}</div>
          </motion.div>
        ))}
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg">Calendario</h2>
          <Link to="/my-bookings" className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
            Ver todo <ArrowRight size={14} />
          </Link>
        </div>
        <BookingCalendar
          bookings={bookings}
          onDateSelect={handleDateSelect}
          onEventClick={(b) => console.log('Booking clicked', b)}
          height={500}
        />
      </div>

      {/* Upcoming bookings */}
      {upcoming.length > 0 && (
        <div>
          <h2 className="font-bold text-lg mb-4">Próximas reservas</h2>
          <div className="space-y-3">
            {upcoming.map((b) => (
              <div key={b.id} className="card flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-600/20 flex items-center justify-center shrink-0">
                  <Clock size={18} className="text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{b.resource.name}</div>
                  <div className="text-sm text-white/40">
                    {formatDateLabel(b.start_time)} · {format(new Date(b.start_time), 'HH:mm')}–{format(new Date(b.end_time), 'HH:mm')}
                  </div>
                </div>
                <span className={clsx('text-xs font-semibold capitalize', STATUS_COLORS[b.status])}>
                  {b.status_display}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        title="Nueva reserva"
      >
        <BookingForm
          initialData={initialSlot}
          onSuccess={() => { setBookingModal(false); fetchBookings() }}
          onCancel={() => setBookingModal(false)}
        />
      </Modal>
    </div>
  )
}
