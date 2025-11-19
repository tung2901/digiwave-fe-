import { ALL_OPTION, DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import {
  createRecord,
  createStaffRecord,
  createTaskRecord,
  fetchStaffRecord,
  getRecord,
  getRecords,
  removeTaskRecord,
  updateTaskRecord
} from '@/request/attendance/record'
import { createStaff } from '@/request/attendance/staff'
import { useAttendanceStore } from '@/store/attendance/attendanceStore'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import {
  AttendanceStaff,
  AttendanceTaskRecord,
  AttendanceTaskType
} from '@/types/attendance'
import { attendanceTaskTypeToLabel } from '@/util/attendance'
import { ColumnDef } from '@tanstack/react-table'
import classNames from 'classnames'
import { get, set } from 'lodash'
import { ChevronRight } from 'lucide-react'
import qs from 'qs'
import { useMemo, useState } from 'react'

export enum CheckAttendanceState {
  STAFF_LIST,
  STAFF_TASKS,
  STAFF_TASK_DETAIL
}

export const useCheckAttendance = () => {
  const [loading, setLoading] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [filterStatus, setFilterStatus] = useState(ALL_OPTION.value)
  const [dialogState, setDialogState] = useState<CheckAttendanceState>(
    CheckAttendanceState.STAFF_LIST
  )
  const [isEdit, setIsEdit] = useState(false)

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [showConfirm] = useConfirmModalStore((state) => [state.show])
  const [
    currentDate,
    staffs,
    records,
    currentRecord,
    currentStaffRecord,
    currentStaff,
    setCurrentRecord,
    setCurrentStaff,
    setCurrentStaffRecord,
    setCurrentTaskRecord
  ] = useAttendanceStore((state) => [
    state.currentDate,
    state.staffs,
    state.records,
    state.currentRecord,
    state.currentStaffRecord,
    state.currentStaff,
    state.setCurrentRecord,
    state.setCurrentStaff,
    state.setCurrentStaffRecord,
    state.setCurrentTaskRecord
  ])
  const [taskRecords, setTaskRecords] = useState<AttendanceTaskRecord[]>([])
  const [currentTaskIndex, setCurrentTaskIndex] = useState<number>()

  const columns: ColumnDef<AttendanceStaff>[] = [
    {
      accessorKey: 'staff',
      header: 'Nhân sự',
      cell: (info: any) => <div>{get(info, 'row.original.fullName', '')}</div>
    },
    {
      accessorKey: 'linkedAccount',
      header: 'Tài khoản',
      cell: (info: any) => (
        <div>{get(info, 'row.original.linkedAccount.username', '--')}</div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      cell: (info: any) => {
        const isChecked = get(info, 'row.original.isChecked', false)
        return (
          <div
            className={classNames(
              'text-xs rounded-full flex justify-center items-center py-1 w-fit px-3',
              isChecked
                ? 'bg-[#73CA68] text-white'
                : 'bg-[#E1E2E5] text-[#7D7D80]'
            )}
          >
            {isChecked ? 'Đã chấm công' : 'Chưa chấm công'}
          </div>
        )
      }
    },
    {
      id: 'actions',
      cell: ({ row }: any) => (
        <div className="cursor-pointer">
          <ChevronRight size={16} />
        </div>
      ),
      size: 48
    }
  ]

  const taskColumns: ColumnDef<AttendanceTaskRecord>[] = [
    {
      accessorKey: 'task',
      header: 'Công việc',
      cell: (info: any) => (
        <div>{get(info, 'row.original.task.name', '--')}</div>
      )
    },
    {
      accessorKey: 'workingDuration',
      header: 'Thời gian',
      cell: (info: any) => (
        <div>{get(info, 'row.original.workingDuration', 0)}h</div>
      )
    },
    {
      accessorKey: 'taskType',
      header: 'Loại công việc',
      cell: (info: any) => (
        <div>
          {attendanceTaskTypeToLabel(
            get(info, 'row.original.taskType', AttendanceTaskType.CC)
          )}
        </div>
      )
    },
    {
      accessorKey: 'completedAmount',
      header: 'Khối lượng',
      cell: (info: any) => (
        <div>
          {get(info, 'row.original.completedAmount', 0)}{' '}
          {get(info, 'row.original.task.unit', '')}
        </div>
      )
    },
    {
      accessorKey: 'description',
      header: 'Nội dung'
    },
    {
      id: 'actions',
      cell: (info: any) => (
        <div className="cursor-pointer">
          <ChevronRight size={16} />
        </div>
      )
    }
  ]

  const backToStaffList = () => {
    setDialogState(CheckAttendanceState.STAFF_LIST)
  }

  const backToStaffTasks = () => {
    setDialogState(CheckAttendanceState.STAFF_TASKS)
  }

  const handleStaffRecordClick = (staff: AttendanceStaff) => {
    const attendanceStaffRecord = get(currentRecord, 'staffRecords', []).find(
      (staffRecord) => staffRecord.staff.id === staff.id
    )
    if (attendanceStaffRecord) {
      setCurrentStaffRecord(attendanceStaffRecord)
      attendanceStaffRecord.taskRecords &&
        setTaskRecords(attendanceStaffRecord.taskRecords)
    }
    setCurrentStaff(staff)
    setDialogState(CheckAttendanceState.STAFF_TASKS)
  }

  const handleAddTaskRecord = () => {
    setDialogState(CheckAttendanceState.STAFF_TASK_DETAIL)
    setIsEdit(false)
  }

  const handleEditTaskRecord = (
    record: AttendanceTaskRecord,
    index: number
  ) => {
    setIsEdit(true)
    setDialogState(CheckAttendanceState.STAFF_TASK_DETAIL)
    setCurrentTaskRecord(record)
    setCurrentTaskIndex(index)
  }

  const confirmAddOrEditTaskRecord = (data: AttendanceTaskRecord) => {
    if (!isEdit) {
      setTaskRecords((prev) => [...prev, data])
    } else {
      if (data.id)
        setTaskRecords((prev) =>
          prev.map((record) => (record.id === data.id ? data : record))
        )
      else
        setTaskRecords((prev) =>
          prev.map((record, index) =>
            index === currentTaskIndex ? data : record
          )
        )
    }
    setDialogState(CheckAttendanceState.STAFF_TASKS)
  }

  const updateTaskRecord = (data: AttendanceTaskRecord) => {
    if (data.id)
      setTaskRecords((prev) =>
        prev.map((record) => (record.id === data.id ? data : record))
      )
    else
      setTaskRecords((prev) =>
        prev.map((record, index) =>
          index === currentTaskIndex ? data : record
        )
      )
    setDialogState(CheckAttendanceState.STAFF_TASKS)
  }

  const handleRemoveTaskRecord = () => {
    if (!currentTaskIndex) return
    showConfirm({
      title: `Xác nhận xoá công việc này?`,
      content: `Bạn có chắc chắn muốn xoá chấm công công việc này?`,
      confirmText: 'Xoá',
      beforeConfirm: () => confirmRemoveTaskRecord(currentTaskIndex)
    })
  }

  const confirmRemoveTaskRecord = (index: number) => {
    setTaskRecords((prev) => prev.filter((_, i) => i !== index))
    setDialogState(CheckAttendanceState.STAFF_TASKS)
  }

  const handleConfirmStaffRecord = async () => {
    if (!taskRecords || taskRecords.length === 0) {
      showError('Lỗi', 'Vui lòng thêm công việc đã làm')
      return
    }
    if (!currentStaff) {
      showError('Lỗi', 'Vui lòng chọn nhân sự')
      return
    }
    try {
      setLoading(true)
      // Add new attendance record if not exist
      let record = currentRecord
      let staffRecord = currentStaffRecord
      // Create new attendance record
      if (!currentRecord) {
        const res = await createRecord({
          date: currentDate
        })
        record = res.data
        // setCurrentRecord(res.data)
      }
      //Add new staff record
      if (!currentStaffRecord) {
        const newStaffRecord = await createStaffRecord({
          staff: currentStaff.id,
          attendanceRecord: record!.id
        })
        staffRecord = newStaffRecord.data
        // setCurrentStaffRecord(newStaffRecord.data)
      }
      // Remove old task records
      if (staffRecord && staffRecord?.taskRecords) {
        const filteredTaskRecords = staffRecord?.taskRecords.filter(
          (taskRecord) =>
            !taskRecords.some((record) => record.id === taskRecord.id)
        )
        const promises = filteredTaskRecords.map(async (taskRecord) => {
          await removeTaskRecord(taskRecord.id)
        })
        await Promise.all(promises)
      }
      // Add or update new task records
      const promises = taskRecords.map(async (taskRecord) => {
        if (!taskRecord.id)
          return await createTaskRecord({
            ...taskRecord,
            task: taskRecord.task?.id,
            staffRecord: staffRecord!.id
          })
        return await updateTaskRecord(taskRecord)
      })
      await Promise.all(promises)
      await fetchStaffRecordById(staffRecord!.id)
      await fetchAttendanceRecord(record!.id)
      setDialogState(CheckAttendanceState.STAFF_LIST)
      showSuccess('Thành công', 'Chấm công thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra, vui lòng thử lại sau')
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceRecord = async (recordId: number) => {
    try {
      setLoading(true)
      const attendanceQuery = qs.stringify({
        populate: [
          'staffRecords',
          'staffRecords.staff',
          'staffRecords.taskRecords',
          'staffRecords.taskRecords.task'
        ]
      })
      const attendanceRecord = await getRecord(recordId, attendanceQuery)
      if (attendanceRecord && attendanceRecord.data) {
        setCurrentRecord(attendanceRecord.data)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách chấm công')
    } finally {
      setLoading(false)
    }
  }

  const fetchStaffRecordById = async (staffRecordId: number) => {
    try {
      setLoading(true)
      const query = qs.stringify({
        populate: ['taskRecords', 'taskRecords.task', 'staff']
      })
      const res = await fetchStaffRecord(staffRecordId, query)
      if (res && res.data) {
        setCurrentStaffRecord(res.data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    columns,
    staffs,
    records,
    searchKey,
    setSearchKey,
    filterStatus,
    setFilterStatus,
    taskColumns,
    taskRecords,
    dialogState,
    backToStaffList,
    backToStaffTasks,
    handleStaffRecordClick,
    handleAddTaskRecord,
    handleEditTaskRecord,
    handleRemoveTaskRecord,
    handleConfirmStaffRecord,
    isEdit,
    confirmAddOrEditTaskRecord,
    confirmRemoveTaskRecord,
    setTaskRecords
  }
}
