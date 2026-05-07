import { useRef, useCallback, useMemo } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'
import { format } from 'date-fns'

const STATUS_COLORS = {
  confirmed: '#6366f1',
  pending: '#f59e0b',
  cancelled: '#ef4444',
  completed: '#10b981',
  no_show: '#6b7280',
}

export default function BookingCalendar({
  bookings = [],
  availabilityData = null,
  onDateSelect,
  onEventClick,
  height = 650,
}) {
  const calendarRef = useRef(null)

  const bookingEvents = bookings.map((b) => ({
    id: b.id,
    title: b.resource?.name || 'Reserva',
    start: b.start_time,
    end: b.end_time,
    backgroundColor: STATUS_COLORS[b.status] || '#6366f1',
    borderColor: 'transparent',
    extendedProps: { booking: b },
  }))

  const backgroundEvents = useMemo(() => {
    if (!availabilityData) return []
    const events = []
    for (const [, dayData] of Object.entries(availabilityData)) {
      if (!dayData.slots) continue
      for (const slot of dayData.slots) {
        if (!slot.available) {
          events.push({
            start: slot.start,
            end: slot.end,
            display: 'background',
            backgroundColor: 'rgba(239,68,68,0.15)',
          })
        }
      }
    }
    return events
  }, [availabilityData])

  const allEvents = [...backgroundEvents, ...bookingEvents]

  const formatLocal = (date) => {
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  const handleDateSelect = useCallback((selectInfo) => {
    onDateSelect?.({
      start: formatLocal(selectInfo.start),
      end: formatLocal(selectInfo.end),
      allDay: selectInfo.allDay,
    })
    selectInfo.view.calendar.unselect()
  }, [onDateSelect])

  const handleEventClick = useCallback((clickInfo) => {
    if (clickInfo.event.display === 'background') return
    onEventClick?.(clickInfo.event.extendedProps.booking)
  }, [onEventClick])

  const renderEventContent = (eventInfo) => {
    if (eventInfo.event.display === 'background') return null
    const booking = eventInfo.event.extendedProps.booking
    return (
      <div className="px-1.5 py-0.5 overflow-hidden">
        <div className="font-semibold text-xs truncate">{eventInfo.event.title}</div>
        {booking && (
          <div className="text-xs opacity-80 truncate">
            {format(new Date(booking.start_time), 'HH:mm')}–{format(new Date(booking.end_time), 'HH:mm')}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="booking-calendar [&_.fc]:text-sm">
      {availabilityData && (
        <div className="flex items-center gap-4 mb-3 text-xs text-white/50">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-500/30 inline-block" />
            Ocupado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-primary-500/60 inline-block" />
            Tu reserva
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-white/10 inline-block" />
            Disponible
          </span>
        </div>
      )}
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        initialView="timeGridWeek"
        locale={esLocale}
        events={allEvents}
        selectable={!!onDateSelect}
        selectAllow={(selectInfo) => selectInfo.start >= new Date()}
        select={handleDateSelect}
        eventClick={handleEventClick}
        eventContent={renderEventContent}
        height={height}
        slotMinTime="07:00:00"
        slotMaxTime="23:00:00"
        slotDuration="00:30:00"
        allDaySlot={false}
        nowIndicator
        eventMinHeight={24}
        dayMaxEvents={3}
        weekends
      />
    </div>
  )
}
