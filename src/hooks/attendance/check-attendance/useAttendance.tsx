import { TaskAutocomplete } from '@/components/attendance/TaskAutocomplete'
import { TaskTypeSelect } from '@/components/attendance/TaskTypeSelect'
import { Input } from '@/components/common/Input'
import { MAX_TASKS_PER_DAY } from '@/const/attendance'
import { ALL_OPTION } from '@/const/default'
import {
  createRecord,
  createStaffRecord,
  createTaskRecord,
  getRecord,
  updateTaskRecord
} from '@/request/attendance/record'
import { useAttendanceStore } from '@/store/attendance/attendanceStore'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import {
  AttendanceRecord,
  AttendanceStaff,
  AttendanceStaffRecord,
  AttendanceTask,
  AttendanceTaskType
} from '@/types/attendance'
import { chunkPromises } from '@/util/promise'
import { formControlClasses } from '@mui/material'
import { ColumnDef } from '@tanstack/react-table'
import { get, set } from 'lodash'
import { Trash2Icon } from 'lucide-react'
import qs from 'qs'
import { useEffect, useMemo, useState } from 'react'
import {
  Controller,
  DefaultValues,
  useFieldArray,
  useForm
} from 'react-hook-form'

export type AttendanceRecordForm = {
  staff?: AttendanceStaff
  staffRecord?: AttendanceStaffRecord
  isChecked: boolean
}
export type TaskForm = {
  task: Partial<AttendanceTask>
  taskType: string
  workingDuration: string
  completedAmount: string
  description: string
}

export type TaskRecordForm = {
  tasks: TaskForm[]
}

export type StaffRecordForm = {
  staffRecords: TaskRecordForm[]
}

const defaultTaskFormValue: TaskForm = {
  task: undefined as AttendanceTask | undefined,
  taskType: '' as AttendanceTaskType,
  workingDuration: '',
  completedAmount: '',
  description: ''
} as TaskForm

const defaultValues: DefaultValues<StaffRecordForm> = {
  staffRecords: [
    {
      tasks: [defaultTaskFormValue]
    }
  ]
}

export const useAttendance = (show: boolean) => {
  const [loading, setLoading] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [filterStatus, setFilterStatus] = useState(ALL_OPTION.value)

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
    reset,
    setValue
  } = useForm<StaffRecordForm>({
    mode: 'onSubmit',
    defaultValues
  })

  const { fields, remove, update, replace } = useFieldArray({
    control,
    name: 'staffRecords'
  })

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
  const showConfirm = useConfirmModalStore((state) => state.show)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const arrayIndexes = useMemo(
    () => Array.from({ length: MAX_TASKS_PER_DAY }, (_, index) => index),
    []
  )

  const handleRemoveData = (staffIndex: number, taskIndex: number) => {
    if (!staffIndex || !taskIndex) return
    confirmRemoveTaskRecord(staffIndex, taskIndex)
    // showConfirm({
    //   title: `Xác nhận xoá công việc này?`,
    //   content: `Bạn có chắc chắn muốn xoá chấm công công việc này?`,
    //   confirmText: 'Xoá',
    //   beforeConfirm: () => confirmRemoveTaskRecord(staffIndex, taskIndex)
    // })
  }

  const confirmRemoveTaskRecord = (staffIndex: number, taskIndex: number) => {
    setValue(
      `staffRecords.${staffIndex}.tasks.${taskIndex}`,
      defaultTaskFormValue
    )
  }

  const columns: ColumnDef<AttendanceRecordForm>[] = useMemo(
    () => [
      {
        accessorKey: 'index',
        header: 'STT',
        cell: ({ row }: any) => <div>{get(row, 'index', 0) + 1}</div>
      },
      {
        accessorKey: 'fullName',
        header: 'Họ và tên',
        cell: (info: any) => (
          <div>{get(info, 'row.original.fullName', '--')}</div>
        )
      },
      {
        accessorKey: 'taskIndex',
        header: 'Công việc số',
        cell: ({ row }: any) => {
          return (
            <div className="flex flex-col justify-center gap-y-1.5">
              {arrayIndexes.map((i) => (
                <div className="h-10 flex items-center" key={i}>
                  CV {i + 1}
                </div>
              ))}
            </div>
          )
        }
      },
      {
        id: 'taskForm',
        header: ({ row }: any) => {
          return (
            <div className="grid grid-cols-5 gap-x-1.5 w-full">
              <div>Công việc</div>
              <div>Loại công việc</div>
              <div>Thời gian</div>
              <div>Khối lượng</div>
              <div>Nội dung</div>
            </div>
          )
        },
        cell: ({ row }: any) => {
          return (
            <div className="grid grid-cols-5 gap-x-1.5">
              <div className="flex flex-col gap-y-1.5">
                {arrayIndexes.map((i) => (
                  <div key={i}>
                    <Controller
                      control={control}
                      name={`staffRecords.${row.index}.tasks.${i}.task`}
                      render={({ field: { onChange, value } }) => (
                        <TaskAutocomplete
                          value={value}
                          onChange={(value) => {
                            onChange(value)
                          }}
                          key={get(value, 'id', '')}
                        />
                      )}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-y-1.5">
                {arrayIndexes.map((i) => (
                  <div key={i}>
                    <Controller
                      control={control}
                      name={`staffRecords.${row.index}.tasks.${i}.taskType`}
                      render={({ field: { onChange, value } }) => (
                        <TaskTypeSelect
                          onChange={onChange}
                          value={value}
                          key={value}
                        />
                      )}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-y-1.5">
                {arrayIndexes.map((i) => (
                  <div key={i}>
                    <Controller
                      control={control}
                      name={`staffRecords.${row.index}.tasks.${i}.workingDuration`}
                      render={({ field: { onChange, value } }) => (
                        <Input
                          type="number"
                          value={value}
                          placeholder="Nhập dữ liệu"
                          onChange={onChange}
                          customClassNames="w-full"
                          customInputClassNames="text-sm"
                        />
                      )}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-y-1.5">
                {arrayIndexes.map((i) => (
                  <div key={i}>
                    <Controller
                      control={control}
                      name={`staffRecords.${row.index}.tasks.${i}.completedAmount`}
                      render={({ field: { onChange, value } }) => (
                        <Input
                          type="number"
                          value={value}
                          placeholder="Nhập dữ liệu"
                          onChange={onChange}
                          customClassNames="w-full"
                          customInputClassNames="text-sm"
                        />
                      )}
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-y-1.5">
                {arrayIndexes.map((i) => (
                  <div key={i}>
                    <Controller
                      control={control}
                      name={`staffRecords.${row.index}.tasks.${i}.description`}
                      render={({ field: { onChange, value } }) => (
                        <Input
                          type="text"
                          value={value}
                          placeholder="Nhập dữ liệu"
                          onChange={onChange}
                          customClassNames="w-full"
                          customInputClassNames="text-sm"
                        />
                      )}
                    />
                  </div>
                ))}
              </div>
            </div>
          )
        }
      }
      // {
      //   id: 'actions',
      //   cell: ({ row }: any) => (
      //     <div className="flex flex-col gap-y-1.5">
      //       {arrayIndexes.map((i) => (
      //         <div
      //           className="cursor-pointer h-10 flex items-center"
      //           key={i}
      //           onClick={() => handleRemoveData(row.index, i)}
      //         >
      //           <Trash2Icon size={20} />
      //         </div>
      //       ))}
      //     </div>
      //   ),
      //   size: 40
      // }
    ],
    [arrayIndexes]
  )

  const submitForm = async (data: any) => {
    try {
      showLoading('Đang lưu dữ liệu...')
      // Add new attendance record if not exist
      let record = currentRecord
      // Create new attendance record
      if (!currentRecord) {
        const res = await createRecord({
          date: currentDate
        })
        record = res.data
        // setCurrentRecord(res.data)
      }

      const promises = staffs.map(async (staff: AttendanceStaff, index) => {
        const taskRecords = get(
          data,
          `staffRecords[${index}].tasks`,
          []
        ) as TaskForm[]
        await handleSaveStaffRecord(record!, staff, taskRecords)
      })

      await chunkPromises(promises, 5)
      await fetchAttendanceRecord(record!.id)
      showSuccess('Thành công', 'Chấm công thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      hideLoading()
    }
  }

  const handleSaveStaffRecord = async (
    dateRecord: AttendanceRecord,
    staff: AttendanceStaff,
    taskRecords: TaskForm[]
  ) => {
    let staffRecord: AttendanceStaffRecord | undefined
    if (dateRecord.staffRecords && dateRecord.staffRecords.length > 0)
      staffRecord = dateRecord.staffRecords.find(
        (staffRecord) => staffRecord.staff.id === staff.id
      )
    //Add new staff record if not exist
    if (!staffRecord) {
      const newStaffRecord = await createStaffRecord({
        staff: staff.id,
        attendanceRecord: dateRecord!.id
      })
      staffRecord = newStaffRecord.data
    }

    const existingTaskRecords = get(staffRecord, 'taskRecords', []).sort(
      (a, b) => a.id - b.id
    )

    const promises = taskRecords.map(
      async (taskRecord: TaskForm, index: number) => {
        const existingTaskRecord = existingTaskRecords[index]
        const body = {
          taskType: get(taskRecord, 'taskType', ''),
          workingDuration: Number(get(taskRecord, 'workingDuration', '0')),
          completedAmount: Number(get(taskRecord, 'completedAmount', '0')),
          description: get(taskRecord, 'description', ''),
          task: taskRecord.task?.id,
          staffRecord: staffRecord!.id
        }
        if (existingTaskRecord)
          await updateTaskRecord(existingTaskRecord.id, body)
        else await createTaskRecord(body)
      }
    )
    await Promise.all(promises)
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

  useEffect(() => {
    if (!currentRecord || !show || !staffs) {
      reset(defaultValues)
      return
    }

    setLoading(true)
    const staffRecords = get(currentRecord, 'staffRecords', [])
    if (!staffRecords || staffRecords.length === 0) return

    const staffRecordForms = staffs.map((staff) => {
      const staffRecord = staffRecords.find(
        (staffRecord) => staffRecord.staff.id === staff.id
      )
      if (!staffRecord) return { tasks: [] }
      const taskRecords = get(staffRecord, 'taskRecords', [])
      const tasks = taskRecords.map((taskRecord) => {
        return {
          task: get(taskRecord, 'task', {}) as AttendanceTask,
          taskType: taskRecord.taskType,
          workingDuration: get(taskRecord, 'workingDuration', 0).toString(),
          completedAmount: get(taskRecord, 'completedAmount', 0).toString(),
          description: taskRecord.description
        }
      }) as TaskForm[]
      return {
        tasks
      }
    })
    reset({
      staffRecords: staffRecordForms
    })
    setLoading(false)
  }, [currentRecord, reset, show, staffs])

  return {
    loading,
    columns,
    searchKey,
    filterStatus,
    setSearchKey,
    setFilterStatus,
    staffs,
    arrayIndexes,
    handleSubmit,
    submitForm,
    reset
  }
}
