import { useState, useEffect } from 'react'
import { Search, Filter, SlidersHorizontal } from 'lucide-react'
import { resourcesApi } from '../services/api'
import ResourceCard from '../components/resources/ResourceCard'

const TYPES = [
  { value: '', label: 'Todos' },
  { value: 'court', label: 'Pistas deportivas' },
  { value: 'room', label: 'Salas' },
  { value: 'space', label: 'Espacios compartidos' },
  { value: 'gym', label: 'Gimnasios' },
  { value: 'pool', label: 'Piscinas' },
]

export default function ResourcesPage() {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const fetchResources = async () => {
      setLoading(true)
      try {
        const params = { is_active: true }
        if (search) params.search = search
        if (type) params.type = type
        const { data } = await resourcesApi.list(params)
        setResources(Array.isArray(data) ? data : data.results || [])
      } catch {}
      setLoading(false)
    }
    const timeout = setTimeout(fetchResources, search ? 400 : 0)
    return () => clearTimeout(timeout)
  }, [search, type])

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black">Recursos disponibles</h1>
        <p className="text-white/40 mt-1">Encuentra y reserva el espacio que necesitas</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Buscar recursos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          {TYPES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setType(value)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                type === value
                  ? 'bg-primary-600 text-white'
                  : 'glass text-white/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-44 rounded-xl bg-white/5 mb-4" />
              <div className="h-4 bg-white/5 rounded mb-2 w-3/4" />
              <div className="h-3 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <SlidersHorizontal size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No se encontraron recursos</p>
          <p className="text-sm mt-1">Prueba con otros filtros de búsqueda</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {resources.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
      )}
    </div>
  )
}
