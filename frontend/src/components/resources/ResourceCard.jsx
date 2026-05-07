import { Link } from 'react-router-dom'
import { Users, Euro, MapPin, ArrowRight } from 'lucide-react'
import clsx from 'clsx'

const TYPE_ICONS = {
  court: '🏸',
  room: '🏢',
  space: '🌐',
  gym: '💪',
  pool: '🏊',
}

export default function ResourceCard({ resource }) {
  return (
    <Link
      to={`/resources/${resource.id}`}
      className="card group hover:border-primary-500/40 hover:shadow-xl hover:shadow-primary-600/10 transition-all duration-300 block"
    >
      <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-gradient-to-br from-primary-900/50 to-surface">
        {resource.image_url ? (
          <img
            src={resource.image_url}
            alt={resource.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            {TYPE_ICONS[resource.type] || '🏠'}
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="badge bg-black/50 backdrop-blur-sm border border-white/10 text-white">
            {resource.type_display}
          </span>
        </div>
      </div>

      <h3 className="font-bold text-base mb-2 group-hover:text-primary-300 transition-colors">
        {resource.name}
      </h3>

      <div className="space-y-1.5 text-sm text-white/50 mb-4">
        {resource.location && (
          <div className="flex items-center gap-1.5">
            <MapPin size={13} />
            <span className="truncate">{resource.location}</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <Users size={13} />
            {resource.capacity} pers.
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-white/80">
            <Euro size={13} />
            {parseFloat(resource.price_per_hour).toFixed(2)}/h
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-primary-400 text-sm font-medium group-hover:gap-2.5 transition-all">
        Ver disponibilidad
        <ArrowRight size={14} />
      </div>
    </Link>
  )
}
