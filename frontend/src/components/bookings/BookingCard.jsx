import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { MapPin, Clock, Euro, RotateCcw, XCircle } from 'lucide-react'
import clsx from 'clsx'

const STATUS_CONFIG = {
  confirmed: { label: 'Confirmada', classes: 'bg-primary-500/20 text-primary-300 border-primary-500/30' },
  pending: { label: 'Pendiente', classes: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  cancelled: { label: 'Cancelada', classes: 'bg-red-500/20 text-red-300 border-red-500/30' },
  completed: { label: 'Completada', classes: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  no_show: { label: 'No presentado', classes: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
}

export default function BookingCard({ booking, onCancel }) {
  const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending
  const start = new Date(booking.start_time)
  const end = new Date(booking.end_time)
  const isCancellable = ['pending', 'confirmed'].includes(booking.status)

  return (
    <div className="card hover:border-white/20 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base truncate">{booking.resource.name}</h3>
          <div className="flex items-center gap-1.5 text-white/40 text-xs mt-0.5">
            <MapPin size={11} />
            <span className="capitalize">{booking.resource.type_display}</span>
          </div>
        </div>
        <span className={clsx('badge border', status.classes)}>{status.label}</span>
      </div>

      <div className="space-y-2 text-sm text-white/70">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-white/30 shrink-0" />
          <span>
            {format(start, "EEEE d 'de' MMMM", { locale: es })}
          </span>
        </div>
        <div className="flex items-center gap-2 pl-5">
          <span>{format(start, 'HH:mm')} — {format(end, 'HH:mm')}</span>
          <span className="text-white/30">·</span>
          <span>{booking.duration_hours}h</span>
        </div>
        {booking.recurrence !== 'none' && (
          <div className="flex items-center gap-2">
            <RotateCcw size={14} className="text-primary-400 shrink-0" />
            <span className="text-primary-300 text-xs">{booking.recurrence_display}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center gap-1 font-bold text-lg">
          <Euro size={16} className="text-white/50" />
          {parseFloat(booking.total_price).toFixed(2)}
        </div>
        {isCancellable && (
          <button
            onClick={() => onCancel(booking)}
            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10"
          >
            <XCircle size={14} />
            Cancelar
          </button>
        )}
      </div>
    </div>
  )
}
