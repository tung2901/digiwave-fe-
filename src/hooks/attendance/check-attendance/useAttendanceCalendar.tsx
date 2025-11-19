import { getRecords } from '@/request/attendance/record'
import { getStaffs } from '@/request/attendance/staff'
import { useAttendanceStore } from '@/store/attendance/attendanceStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { AttendanceRecord, AttendanceStaff } from '@/types/attendance'
import { get } from 'lodash'
import moment, { Moment } from 'moment'
import qs from 'qs'
import { useEffect, useMemo, useState } from 'react'

export const useAttendanceCalendar = () => {
  const [loading, setLoading] = useState(false)
  const [checkAttendanceModal, setCheckAttendanceModal] = useState(false)

  const [startDate, setStartDate] = useState<Moment>()
  const [endDate, setEndDate] = useState<Moment>()

  const [
    staffs,
    records,
    setStaffs,
    setRecords,
    setCurrentDate,
    setCurrentRecord
  ] = useAttendanceStore((state) => [
    state.staffs,
    state.records,
    state.setStaffs,
    state.setRecords,
    state.setCurrentDate,
    state.setCurrentRecord
  ])
  const [showError] = useSnackBarStore((state) => [state.error])

  const handleDateClick = (date: any) => {
    setCurrentDate(date)
    const record = records.find((record) => record.date === date)
    if (record) setCurrentRecord(record)
    else setCurrentRecord(undefined)
    setCheckAttendanceModal(true)
  }

  const handleDateRangeChange = (start: Moment, end: Moment) => {
    if (loading) return
    setStartDate(start)
    setEndDate(end)
  }

  const fetchAllStaffs = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        filters: {
          isActive: true
        },
        pagination: {
          page: 1,
          pageSize: 1000
        },
        sort: ['id:desc'],
        populate: ['linkedAccount']
      })
      const res = await getStaffs(query)
      if (res) {
        setStaffs(res.data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAllRecords = async () => {
    try {
      setLoading(true)
      const filters = {
        date: {
          $gte: startDate?.utc().toISOString(),
          $lte: endDate?.utc().toISOString()
        }
      }
      const query = qs.stringify({
        filters,
        pagination: {
          page: 1,
          pageSize: 1000
        },
        populate: [
          'staffRecords',
          'staffRecords.staff',
          'staffRecords.taskRecords',
          'staffRecords.taskRecords.task'
        ]
      })
      const res = await getRecords(query)
      if (res) {
        setRecords(res.data)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách chấm công')
    } finally {
      setLoading(false)
    }
  }

  const mappedRecordEvents = useMemo(
    () =>
      records.map((record: AttendanceRecord) => {
        const checkedCount = record.staffRecords.filter((staffRecord) => {
          return (
            staffRecord.taskRecords.length > 0 &&
            staffRecord.taskRecords.some(
              (taskRecord) => !!taskRecord.task && !!taskRecord.taskType
            )
          )
        }).length
        return {
          title: `${checkedCount} đã chấm công`,
          date: record.date,
          allDay: true,
          display: 'list-item',
          borderColor: 'green'
        }
      }),
    [records]
  )

  useEffect(() => {
    if ((endDate && staffs) || !checkAttendanceModal) fetchAllRecords()
  }, [endDate, staffs, checkAttendanceModal])

  return {
    loading,
    handleDateClick,
    handleDateRangeChange,
    records,
    checkAttendanceModal,
    fetchAllStaffs,
    fetchAllRecords,
    setCheckAttendanceModal,
    mappedRecordEvents
  }
}
