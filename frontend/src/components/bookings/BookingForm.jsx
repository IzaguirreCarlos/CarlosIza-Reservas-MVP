import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, addHours, parseISO } from 'date-fns'
import { Calendar, Clock, RotateCcw, FileText, X } from 'lucide-react'
import { bookingsApi, resourcesApi } from '../../services/api'
import toast from 'react-hot-toast'

const schema = z.object({
  resource: z.string().min(1, 'Selecciona un recurso'),
  start_time: z.string().min(1, 'Selecciona la hora de inicio'),
  end_time: z.string().min(1, 'Selecciona la hora de fin'),
  recurrence: z.enum(['none', 'daily', 'weekly', 'biweekly']),
  recurrence_end_date: z.string().optional(),
  notes: z.string().max(500).optional(),
})

const nowLocal = () => {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export default function BookingForm({ initialData = {}, onSuccess, onCancel }) {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(false)
  const [availability, setAvailability] = useState(null)

  const {
    register, handleSubmit, watch, setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      resource: initialData.resource_id || '',
      start_time: initialData.start || '',
      end_time: initialData.end || '',
      recurrence: 'none',
      notes: '',
    },
  })

  const resourceId = watch('resource')
  const startTime = watch('start_time')
  const recurrence = watch('recurrence')

  useEffect(() => {
    resourcesApi.list({ is_active: true }).then(({ data }) => setResources(data.results || data))
  }, [])

  useEffect(() => {
    if (!startTime) return
    const defaultEnd = format(addHours(new Date(startTime), 1), "yyyy-MM-dd'T'HH:mm")
    setValue('end_time', defaultEnd)
  }, [startTime, setValue])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        start_time: new Date(data.start_time).toISOString(),
        end_time: new Date(data.end_time).toISOString(),
      }
      if (!payload.recurrence_end_date) delete payload.recurrence_end_date
      await bookingsApi.create(payload)
      toast.success('¡Reserva creada correctamente!')
      onSuccess?.()
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs && typeof errs === 'object') {
        const msgs = Object.values(errs).flat().filter(Boolean)
        msgs.forEach((msg) => toast.error(String(msg)))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">Recurso</label>
        <select {...register('resource')} className="input-field">
          <option value="">Selecciona un recurso...</option>
          {resources.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.price_per_hour}€/h
            </option>
          ))}
        </select>
        {errors.resource && <p className="text-red-400 text-xs mt-1">{errors.resource.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1.5">
            <Calendar size={14} className="inline mr-1" />Inicio
          </label>
          <input type="datetime-local" {...register('start_time')} min={nowLocal()} className="input-field" />
          {errors.start_time && <p className="text-red-400 text-xs mt-1">{errors.start_time.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1.5">
            <Clock size={14} className="inline mr-1" />Fin
          </label>
          <input type="datetime-local" {...register('end_time')} min={nowLocal()} className="input-field" />
          {errors.end_time && <p className="text-red-400 text-xs mt-1">{errors.end_time.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          <RotateCcw size={14} className="inline mr-1" />Recurrencia
        </label>
        <select {...register('recurrence')} className="input-field">
          <option value="none">Sin recurrencia</option>
          <option value="daily">Diaria</option>
          <option value="weekly">Semanal</option>
          <option value="biweekly">Quincenal</option>
        </select>
      </div>

      {recurrence !== 'none' && (
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1.5">Fecha fin recurrencia</label>
          <input type="date" {...register('recurrence_end_date')} className="input-field" />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-white/70 mb-1.5">
          <FileText size={14} className="inline mr-1" />Notas
        </label>
        <textarea
          {...register('notes')}
          rows={3}
          placeholder="Información adicional..."
          className="input-field resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancelar
        </button>
        <button type="submit" disabled={loading} className="btn-primary flex-1">
          {loading ? 'Reservando...' : 'Confirmar reserva'}
        </button>
      </div>
    </form>
  )
}
