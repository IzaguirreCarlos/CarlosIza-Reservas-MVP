import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Users, BookOpen, TrendingUp, Euro, Plus, Trash2,
  ToggleLeft, ToggleRight, Calendar, X, Clock,
} from 'lucide-react'
import { bookingsApi, resourcesApi, authApi } from '../services/api'
import Modal from '../components/ui/Modal'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const RESOURCE_TYPES = [
  { value: 'court', label: 'Pista deportiva' },
  { value: 'room', label: 'Sala' },
  { value: 'space', label: 'Espacio compartido' },
  { value: 'gym', label: 'Gimnasio' },
  { value: 'pool', label: 'Piscina' },
]

const resourceSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  type: z.string().min(1, 'Selecciona un tipo'),
  description: z.string().optional(),
  capacity: z.coerce.number().int().min(1, 'Mínimo 1 persona'),
  price_per_hour: z.coerce.number().min(0, 'Precio inválido'),
  location: z.string().optional(),
  min_booking_hours: z.coerce.number().min(0.5).default(1),
  max_booking_hours: z.coerce.number().min(0.5).default(4),
  rules: z.string().optional(),
})

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-white/50">{label}</span>
        <Icon size={18} className={color} />
      </div>
      <div className="text-3xl font-black">{value ?? '—'}</div>
    </div>
  )
}

function ResourceFormModal({ resource, onClose, onSaved }) {
  const isEdit = !!resource?.id
  const {
    register, handleSubmit, formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      name: resource?.name || '',
      type: resource?.type || '',
      description: resource?.description || '',
      capacity: resource?.capacity || 1,
      price_per_hour: resource?.price_per_hour || 0,
      location: resource?.location || '',
      min_booking_hours: resource?.min_booking_hours || 1,
      max_booking_hours: resource?.max_booking_hours || 4,
      rules: resource?.rules || '',
    },
  })

  const [amenities, setAmenities] = useState(resource?.amenities || [])
  const [amenityInput, setAmenityInput] = useState('')

  const addAmenity = () => {
    const val = amenityInput.trim()
    if (val && !amenities.includes(val)) {
      setAmenities((prev) => [...prev, val])
    }
    setAmenityInput('')
  }

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, amenities }
      if (isEdit) {
        await resourcesApi.update(resource.id, payload)
        toast.success('Recurso actualizado.')
      } else {
        await resourcesApi.create(payload)
        toast.success('Recurso creado.')
      }
      onSaved()
    } catch {}
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-white/70 mb-1">Nombre</label>
          <input {...register('name')} className="input-field" placeholder="Pista de tenis 1" />
          {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Tipo</label>
          <select {...register('type')} className="input-field">
            <option value="">Seleccionar...</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {errors.type && <p className="text-red-400 text-xs mt-1">{errors.type.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Ubicación</label>
          <input {...register('location')} className="input-field" placeholder="Pabellón A" />
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Capacidad (personas)</label>
          <input type="number" {...register('capacity')} className="input-field" min="1" />
          {errors.capacity && <p className="text-red-400 text-xs mt-1">{errors.capacity.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Precio/hora (€)</label>
          <input type="number" step="0.01" {...register('price_per_hour')} className="input-field" min="0" />
          {errors.price_per_hour && <p className="text-red-400 text-xs mt-1">{errors.price_per_hour.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Horas mín. reserva</label>
          <input type="number" step="0.5" {...register('min_booking_hours')} className="input-field" min="0.5" />
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Horas máx. reserva</label>
          <input type="number" step="0.5" {...register('max_booking_hours')} className="input-field" min="0.5" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-white/70 mb-1">Descripción</label>
          <textarea {...register('description')} rows={2} className="input-field resize-none" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-white/70 mb-1">Normas</label>
          <textarea {...register('rules')} rows={2} className="input-field resize-none" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-white/70 mb-1">Comodidades</label>
          <div className="flex gap-2 mb-2">
            <input
              value={amenityInput}
              onChange={(e) => setAmenityInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
              className="input-field flex-1"
              placeholder="Ej: WiFi, Duchas..."
            />
            <button type="button" onClick={addAmenity} className="btn-secondary !py-2 !px-3">
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a) => (
              <span key={a} className="badge bg-white/5 border border-white/10 text-white/70 flex items-center gap-1">
                {a}
                <button type="button" onClick={() => setAmenities((p) => p.filter((x) => x !== a))}>
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear recurso'}
        </button>
      </div>
    </form>
  )
}

function SchedulesModal({ resource, onClose }) {
  const [schedules, setSchedules] = useState(() =>
    DAYS.map((_, i) => {
      const existing = resource.availability_schedules?.find((s) => s.day_of_week === i)
      return {
        day_of_week: i,
        open_time: existing?.open_time || '08:00',
        close_time: existing?.close_time || '22:00',
        is_closed: existing?.is_closed ?? (i === 6),
      }
    })
  )
  const [saving, setSaving] = useState(false)

  const update = (idx, field, value) => {
    setSchedules((prev) => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s))
  }

  const save = async () => {
    setSaving(true)
    try {
      await resourcesApi.setSchedules(resource.id, schedules)
      toast.success('Horarios guardados.')
      onClose()
    } catch {}
    setSaving(false)
  }

  return (
    <div className="space-y-3">
      {schedules.map((s, i) => (
        <div key={i} className={clsx(
          'flex items-center gap-3 p-3 rounded-xl border transition-colors',
          s.is_closed ? 'border-white/5 bg-white/2 opacity-50' : 'border-white/10 bg-white/5'
        )}>
          <span className="text-sm font-medium w-24 shrink-0">{DAYS[i]}</span>
          <input
            type="time"
            value={s.open_time}
            onChange={(e) => update(i, 'open_time', e.target.value)}
            disabled={s.is_closed}
            className="input-field !py-1.5 !px-2 flex-1 min-w-0 text-sm"
          />
          <span className="text-white/30 text-sm">—</span>
          <input
            type="time"
            value={s.close_time}
            onChange={(e) => update(i, 'close_time', e.target.value)}
            disabled={s.is_closed}
            className="input-field !py-1.5 !px-2 flex-1 min-w-0 text-sm"
          />
          <label className="flex items-center gap-1.5 text-xs text-white/50 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={s.is_closed}
              onChange={(e) => update(i, 'is_closed', e.target.checked)}
              className="rounded"
            />
            Cerrado
          </label>
        </div>
      ))}
      <div className="flex gap-3 pt-2">
        <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
        <button onClick={save} disabled={saving} className="btn-primary flex-1">
          {saving ? 'Guardando...' : 'Guardar horarios'}
        </button>
      </div>
    </div>
  )
}

function BlockedDatesModal({ resource, onClose }) {
  const [blocked, setBlocked] = useState(resource.blocked_dates || [])
  const [dateInput, setDateInput] = useState('')
  const [reasonInput, setReasonInput] = useState('')
  const [adding, setAdding] = useState(false)

  const addDate = async () => {
    if (!dateInput) return
    setAdding(true)
    try {
      const { data } = await resourcesApi.addBlockedDate(resource.id, { date: dateInput, reason: reasonInput })
      setBlocked((prev) => [...prev, data])
      setDateInput('')
      setReasonInput('')
      toast.success('Fecha bloqueada.')
    } catch {}
    setAdding(false)
  }

  const removeDate = async (bd) => {
    try {
      await resourcesApi.removeBlockedDate(resource.id, { date: bd.date })
      setBlocked((prev) => prev.filter((b) => b.id !== bd.id))
      toast.success('Fecha desbloqueada.')
    } catch {}
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="date"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="input-field flex-1"
        />
        <input
          value={reasonInput}
          onChange={(e) => setReasonInput(e.target.value)}
          placeholder="Motivo (opcional)"
          className="input-field flex-1"
        />
        <button onClick={addDate} disabled={adding || !dateInput} className="btn-primary !py-2 !px-3">
          <Plus size={16} />
        </button>
      </div>

      {blocked.length === 0 ? (
        <p className="text-center text-white/30 py-6 text-sm">Sin fechas bloqueadas</p>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {blocked.map((bd) => (
            <div key={bd.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
              <div>
                <span className="text-sm font-medium">
                  {new Date(bd.date + 'T00:00:00').toLocaleDateString('es', { day: '2-digit', month: 'long', year: 'numeric' })}
                </span>
                {bd.reason && <span className="text-xs text-white/40 ml-2">{bd.reason}</span>}
              </div>
              <button
                onClick={() => removeDate(bd)}
                className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button onClick={onClose} className="btn-secondary w-full">Cerrar</button>
    </div>
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [resources, setResources] = useState([])
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const [resourceModal, setResourceModal] = useState(null)
  const [schedulesModal, setSchedulesModal] = useState(null)
  const [blockedModal, setBlockedModal] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, resourcesRes, usersRes, bookingsRes] = await Promise.all([
        bookingsApi.stats(),
        resourcesApi.list(),
        authApi.users(),
        bookingsApi.list({ ordering: '-created_at' }),
      ])
      setStats(statsRes.data)
      setResources(Array.isArray(resourcesRes.data) ? resourcesRes.data : resourcesRes.data.results || [])
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.results || [])
      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : bookingsRes.data.results || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  const toggleResourceActive = async (resource) => {
    try {
      await resourcesApi.update(resource.id, { is_active: !resource.is_active })
      setResources((prev) =>
        prev.map((r) => r.id === resource.id ? { ...r, is_active: !r.is_active } : r)
      )
      toast.success(`Recurso ${resource.is_active ? 'desactivado' : 'activado'}.`)
    } catch {}
  }

  const deleteResource = async (resource) => {
    if (!window.confirm(`¿Eliminar "${resource.name}"? Esta acción no se puede deshacer.`)) return
    try {
      await resourcesApi.delete(resource.id)
      setResources((prev) => prev.filter((r) => r.id !== resource.id))
      toast.success('Recurso eliminado.')
    } catch {}
  }

  const openSchedules = async (resource) => {
    try {
      const { data } = await resourcesApi.get(resource.id)
      setSchedulesModal(data)
    } catch {}
  }

  const openBlocked = async (resource) => {
    try {
      const { data } = await resourcesApi.get(resource.id)
      setBlockedModal(data)
    } catch {}
  }

  const TABS = [
    { key: 'overview', label: 'Resumen' },
    { key: 'resources', label: 'Recursos' },
    { key: 'bookings', label: 'Reservas' },
    { key: 'users', label: 'Usuarios' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black">Panel de Administración</h1>
        <p className="text-white/40 mt-1">Gestión global del sistema</p>
      </div>

      <div className="flex gap-1 glass rounded-xl p-1 w-fit">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === key ? 'bg-primary-600 text-white' : 'text-white/60 hover:text-white'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total reservas" value={stats?.total_bookings} icon={BookOpen} color="text-primary-400" />
            <StatCard label="Ingresos totales" value={stats ? `${parseFloat(stats.total_revenue).toFixed(0)}€` : null} icon={Euro} color="text-emerald-400" />
            <StatCard label="Confirmadas" value={stats?.by_status?.confirmed} icon={TrendingUp} color="text-blue-400" />
            <StatCard label="Canceladas" value={stats?.by_status?.cancelled} icon={BookOpen} color="text-red-400" />
          </div>

          {stats?.monthly?.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-4">Reservas por mes</h3>
              <div className="space-y-2">
                {stats.monthly.slice(-6).map((m) => (
                  <div key={m.month} className="flex items-center gap-3 text-sm">
                    <span className="text-white/40 w-20 shrink-0">
                      {new Date(m.month).toLocaleDateString('es', { month: 'short', year: '2-digit' })}
                    </span>
                    <div className="flex-1 h-6 bg-white/5 rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-primary-600 rounded-lg transition-all"
                        style={{ width: `${Math.min((m.count / (stats.total_bookings || 1)) * 200, 100)}%` }}
                      />
                    </div>
                    <span className="text-white/70 w-8 text-right">{m.count}</span>
                    <span className="text-emerald-400 w-20 text-right">{parseFloat(m.revenue || 0).toFixed(0)}€</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Resources */}
      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setResourceModal({})}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={16} /> Nuevo recurso
            </button>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-white/40 border-b border-white/10">
                  <th className="pb-3 font-medium">Nombre</th>
                  <th className="pb-3 font-medium">Tipo</th>
                  <th className="pb-3 font-medium">Capacidad</th>
                  <th className="pb-3 font-medium">Precio/h</th>
                  <th className="pb-3 font-medium">Estado</th>
                  <th className="pb-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {resources.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 font-medium">{r.name}</td>
                    <td className="py-3 text-white/60">{r.type_display}</td>
                    <td className="py-3 text-white/60">{r.capacity} pers.</td>
                    <td className="py-3 text-white/60">{parseFloat(r.price_per_hour).toFixed(2)}€</td>
                    <td className="py-3">
                      <span className={clsx('badge border', r.is_active
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border-red-500/30'
                      )}>
                        {r.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setResourceModal(r)}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors text-xs"
                          title="Editar"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => openSchedules(r)}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          title="Horarios"
                        >
                          <Clock size={14} />
                        </button>
                        <button
                          onClick={() => openBlocked(r)}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          title="Fechas bloqueadas"
                        >
                          <Calendar size={14} />
                        </button>
                        <button
                          onClick={() => toggleResourceActive(r)}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          title={r.is_active ? 'Desactivar' : 'Activar'}
                        >
                          {r.is_active ? <ToggleRight size={16} className="text-emerald-400" /> : <ToggleLeft size={16} />}
                        </button>
                        <button
                          onClick={() => deleteResource(r)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings */}
      {tab === 'bookings' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/40 border-b border-white/10">
                <th className="pb-3 font-medium">Usuario</th>
                <th className="pb-3 font-medium">Recurso</th>
                <th className="pb-3 font-medium">Inicio</th>
                <th className="pb-3 font-medium">Estado</th>
                <th className="pb-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.slice(0, 20).map((b) => (
                <tr key={b.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 text-white/80">{b.user?.email || '—'}</td>
                  <td className="py-3 text-white/80">{b.resource?.name}</td>
                  <td className="py-3 text-white/60">
                    {new Date(b.start_time).toLocaleDateString('es', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                    {' '}{new Date(b.start_time).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3">
                    <span className={clsx('badge border text-xs', {
                      'bg-primary-500/20 text-primary-300 border-primary-500/30': b.status === 'confirmed',
                      'bg-amber-500/20 text-amber-300 border-amber-500/30': b.status === 'pending',
                      'bg-red-500/20 text-red-300 border-red-500/30': b.status === 'cancelled',
                      'bg-emerald-500/20 text-emerald-300 border-emerald-500/30': b.status === 'completed',
                    })}>
                      {b.status_display}
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold">{parseFloat(b.total_price).toFixed(2)}€</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/40 border-b border-white/10">
                <th className="pb-3 font-medium">Usuario</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Rol</th>
                <th className="pb-3 font-medium">Estado</th>
                <th className="pb-3 font-medium">Registrado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 font-medium">{u.first_name} {u.last_name}</td>
                  <td className="py-3 text-white/60">{u.email}</td>
                  <td className="py-3">
                    <span className={clsx('badge border capitalize', u.role === 'admin'
                      ? 'bg-primary-500/20 text-primary-300 border-primary-500/30'
                      : 'bg-white/5 text-white/50 border-white/10'
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={clsx('badge border', u.is_active
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/30'
                    )}>
                      {u.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="py-3 text-white/60">
                    {u.date_joined ? new Date(u.date_joined).toLocaleDateString('es') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal crear/editar recurso */}
      <Modal
        isOpen={resourceModal !== null}
        onClose={() => setResourceModal(null)}
        title={resourceModal?.id ? `Editar — ${resourceModal.name}` : 'Nuevo recurso'}
        size="lg"
      >
        {resourceModal !== null && (
          <ResourceFormModal
            resource={resourceModal?.id ? resourceModal : null}
            onClose={() => setResourceModal(null)}
            onSaved={() => { setResourceModal(null); loadData() }}
          />
        )}
      </Modal>

      {/* Modal horarios */}
      <Modal
        isOpen={schedulesModal !== null}
        onClose={() => setSchedulesModal(null)}
        title={`Horarios — ${schedulesModal?.name || ''}`}
      >
        {schedulesModal && (
          <SchedulesModal
            resource={schedulesModal}
            onClose={() => setSchedulesModal(null)}
          />
        )}
      </Modal>

      {/* Modal fechas bloqueadas */}
      <Modal
        isOpen={blockedModal !== null}
        onClose={() => setBlockedModal(null)}
        title={`Fechas bloqueadas — ${blockedModal?.name || ''}`}
      >
        {blockedModal && (
          <BlockedDatesModal
            resource={blockedModal}
            onClose={() => setBlockedModal(null)}
          />
        )}
      </Modal>
    </div>
  )
}
