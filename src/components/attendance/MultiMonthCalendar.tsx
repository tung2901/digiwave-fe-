import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import viLocale from '@fullcalendar/core/locales/vi'
import interactionPlugin from '@fullcalendar/interaction'
import timeGridPlugin from '@fullcalendar/timegrid'
import moment, { Moment } from 'moment'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useEffect, useState } from 'react'
import React from 'react'

type Props = {
  onDateClick?: (date: string) => void
  onDateRangeChange?: (start: Moment, end: Moment) => void
  events?: any[]
}

export default function MonthViewCalendar({
  onDateClick,
  onDateRangeChange,
  events
}: Props) {
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState<Moment>()
  const [endDate, setEndDate] = useState<Moment>()

  const calendarRef = React.createRef<FullCalendar>()

  const showError = useSnackBarStore((state) => state.error)
  const handleDateClick = (arg: any) => {
    const today = moment.utc()
    const pickedDate = moment.utc(arg.dateStr, 'YYYY-MM-DD')
    if (pickedDate.isAfter(today)) {
      showError('Lỗi', 'Không thể chọn ngày trong tương lai')
      return
    }
    onDateClick?.(arg.dateStr)
  }

  const handleChangeMonth = (dateInfo: any) => {
    // handleChangeMonth?.(dateInfo)
    const { start, end } = dateInfo

    if (!startDate || Math.abs(moment.utc(start).diff(startDate, 'days')) > 1) {
      setStartDate(moment.utc(start))
    }
    if (!endDate || Math.abs(moment.utc(end).diff(endDate, 'days')) > 1) {
      setEndDate(moment.utc(end))
    }

    if (startDate && endDate) {
      onDateRangeChange?.(startDate, endDate)
    }
  }

  return (
    <FullCalendar
      ref={calendarRef}
      plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin]}
      initialView="dayGridMonth"
      locale={'vi'}
      locales={[viLocale]}
      dateClick={handleDateClick}
      events={events}
      datesSet={handleChangeMonth}
      selectable
    />
  )
}
