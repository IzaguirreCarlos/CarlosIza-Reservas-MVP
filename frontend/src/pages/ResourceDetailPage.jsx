import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format, addDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { Users, Euro, MapPin, Clock, CheckCircle2, ChevronLeft } from 'lucide-react'
import { resourcesApi, bookingsApi } from '../services/api'
import BookingCalendar from '../components/calendar/BookingCalendar'
import Modal from '../components/ui/Modal'
import BookingForm from '../components/bookings/BookingForm'
import toast from 'react-hot-toast'

export default function ResourceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resource, setResource] = useState(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingModal, setBookingModal] = useState(false)
  const [initialSlot, setInitialSlot] = useState({})
  const [availabilityData, setAvailabilityData] = useState(null)

  const rangeStart = format(new Date(), 'yyyy-MM-dd')
  const rangeEnd = format(addDays(new Date(), 30), 'yyyy-MM-dd')

  useEffect(() => {
    const load = async () => {
      try {
        const [resourceRes, bookingsRes, availRes] = await Promise.all([
          resourcesApi.get(id),
          bookingsApi.calendar({ resource: id, start: rangeStart, end: rangeEnd }),
          resourcesApi.availability(id, { start: rangeStart, end: rangeEnd }),
        ])
        setResource(resourceRes.data)
        setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : bookingsRes.data.results || [])
        setAvailabilityData(availRes.data)
      } catch {
        navigate('/resources')
      }
      setLoading(false)
    }
    load()
  }, [id])

  const handleDateSelect = (slot) => {
    setInitialSlot({ ...slot, resource_id: id })
    setBookingModal(true)
  }

  const refetchBookings = async () => {
    try {
      const [bookingsRes, availRes] = await Promise.all([
        bookingsApi.calendar({ resource: id, start: rangeStart, end: rangeEnd }),
        resourcesApi.availability(id, { start: rangeStart, end: rangeEnd }),
      ])
      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : bookingsRes.data.results || [])
      setAvailabilityData(availRes.data)
    } catch {}
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 card rounded-2xl bg-white/5" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 card bg-white/5 lg:col-span-2" />
          <div className="h-96 card bg-white/5" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back + Header */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
      >
        <ChevronLeft size={16} /> Volver
      </button>

      <div className="card">
        <div className="flex flex-col lg:flex-row gap-6">
          {resource.image_url ? (
            <img
              src={resource.image_url}
              alt={resource.name}
              className="w-full lg:w-72 h-48 lg:h-auto object-cover rounded-xl shrink-0"
            />
          ) : (
            <div className="w-full lg:w-72 h-48 rounded-xl bg-gradient-to-br from-primary-900/50 to-surface-card flex items-center justify-center text-7xl shrink-0">
              🏢
            </div>
          )}

          <div className="flex-1">
            <div className="flex items-start gap-3 mb-4">
              <div>
                <h1 className="text-2xl font-black">{resource.name}</h1>
                <span className="badge bg-primary-500/20 text-primary-300 border border-primary-500/20 mt-1">
                  {resource.type_display}
                </span>
              </div>
            </div>

            {resource.description && (
              <p className="text-white/60 text-sm leading-relaxed mb-4">{resource.description}</p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2 text-white/60">
                <Users size={15} className="text-primary-400" />
                <span>{resource.capacity} personas</span>
              </div>
              <div className="flex items-center gap-2 text-white/60">
                <Euro size={15} className="text-primary-400" />
                <span className="font-semibold text-white">{parseFloat(resource.price_per_hour).toFixed(2)}€/h</span>
              </div>
              <div className="flex items-center gap-2 text-white/60">
                <Clock size={15} className="text-primary-400" />
                <span>{resource.min_booking_hours}h — {resource.max_booking_hours}h</span>
              </div>
              {resource.location && (
                <div className="flex items-center gap-2 text-white/60 col-span-2">
                  <MapPin size={15} className="text-primary-400" />
                  <span>{resource.location}</span>
                </div>
              )}
            </div>

            {resource.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {resource.amenities.map((a) => (
                  <span key={a} className="badge bg-white/5 border border-white/10 text-white/60">
                    <CheckCircle2 size={11} className="text-primary-400" />
                    {a}
                  </span>
                ))}
              </div>
            )}

            <button
              onClick={() => setBookingModal(true)}
              className="btn-primary mt-6"
            >
              Reservar ahora
            </button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <h2 className="font-bold text-lg mb-5">Disponibilidad</h2>
        <p className="text-sm text-white/40 mb-4">
          Haz clic en un hueco libre para crear una reserva rápidamente.
        </p>
        <BookingCalendar
          bookings={bookings}
          availabilityData={availabilityData}
          onDateSelect={handleDateSelect}
          height={550}
        />
      </div>

      <Modal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        title={`Reservar — ${resource.name}`}
      >
        <BookingForm
          initialData={initialSlot}
          onSuccess={() => {
            setBookingModal(false)
            refetchBookings()
            toast.success('¡Reserva realizada!')
          }}
          onCancel={() => setBookingModal(false)}
        />
      </Modal>
    </div>
  )
}
