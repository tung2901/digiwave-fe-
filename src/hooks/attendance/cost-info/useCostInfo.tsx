import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useLoadingStore } from '@/store/loadingStore'
import {
  AttendanceStaff,
  StaffCost,
  StaffCostForm,
  StaffCostType
} from '@/types/attendance'
import { get } from 'lodash'
import { Edit } from 'lucide-react'
import { Moment } from 'moment'
import moment from 'moment'
import {
  createCost,
  createRecord,
  createStaffRecord,
  getCosts,
  getRecords,
  getStaffRecords,
  updateCost,
  updateStaffRecord
} from '@/request/attendance/record'

export const useCostInfo = () => {
  const [costs, setCosts] = useState<AttendanceStaff[]>([])
  const [loading, setLoading] = useState(true)

  const [currentStaff, setCurrentStaff] = useState<AttendanceStaff | null>()
  const [currentStaffCost, setCurrentStaffCost] = useState<StaffCost>()
  const [startDate, setStartDate] = useState<Moment | null>(
    moment.utc().startOf('month')
  )
  const [endDate, setEndDate] = useState<Moment | null>(
    moment.utc().endOf('month')
  )

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [addNewModal, setAddNewModal] = useState(false)
  const [isEdit, setIsEdit] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const columns: ColumnDef<StaffCost>[] = [
    {
      accessorKey: 'staff',
      header: 'Nhân sự',
      cell: ({ row }) => {
        return get(row.original, 'staffRecord.staff.fullName', '--')
      }
    },
    {
      accessorKey: 'date',
      header: 'Ngày',
      cell: ({ row }) => {
        const date = get(
          row.original,
          'staffRecord.attendanceRecord.date',
          moment().format('YYYY-MM-DD')
        )
        return moment(date, 'YYYY-MM-DD').format('DD/MM/YYYY')
      }
    },
    {
      accessorKey: 'type',
      header: 'Loại phát sinh',
      cell: ({ row }) => {
        const isAdd =
          get(row.original, 'type', StaffCostType.Add) === StaffCostType.Add
        return (
          <div
            className="text-white text-xs rounded-full flex justify-center items-center py-1 w-fit px-3"
            style={{
              backgroundColor: isAdd ? '#53C278' : '#FF5759',
              color: 'white'
            }}
          >
            {isAdd ? 'Phát sinh thêm' : 'Phát sinh giảm'}
          </div>
        )
      }
    },
    {
      accessorKey: 'content',
      header: 'Nội dung',
      cell: (info: any) => {
        return get(info, 'row.original.description', '--')
      }
    },
    {
      id: 'actions',
      cell: (info: any) => (
        <div
          className="cursor-pointer"
          onClick={() => handleOnEdit(get(info, 'row.original'))}
        >
          <Edit size={20} color="#5A69CC" />
        </div>
      )
    }
  ]

  const searchStaffCosts = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = [
        {
          staffRecord: {
            attendanceRecord: {
              date: {
                $gte: startDate?.toISOString(),
                $lte: endDate?.toISOString()
              }
            }
          }
        }
      ] as any[]
      if (currentStaff) {
        filters.push({
          staffRecord: {
            staff: {
              id: currentStaff.id
            }
          }
        })
      }
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['staffRecord.attendanceRecord.date:desc'],
        populate: [
          'staffRecord',
          'staffRecord.staff',
          'staffRecord.attendanceRecord'
        ]
      })
      const res = await getCosts(query)
      if (res) {
        setCosts(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách chi phí')
    } finally {
      setLoading(false)
    }
  }, 200)

  const handleAddNew = async (formAddData: StaffCostForm) => {
    const date = get(formAddData, 'date', moment.utc().toISOString())
    const staff = get(formAddData, 'staff', null)
    const filters = {
      attendanceRecord: {
        date: moment(date).format('YYYY-MM-DD')
      }
    } as any
    if (staff) filters.staff = { id: staff.id }
    const query = qs.stringify({
      filters,
      pagination: {
        page: 1,
        pageSize: 1
      },
      populate: ['staff', 'attendanceRecord']
    })
    let staffRecord
    const res = await getStaffRecords(query)
    if (res && res.data && res.data.length > 0) staffRecord = res.data[0]
    else {
      // Check attendance record
      let record
      const query = qs.stringify({
        filters: {
          date: moment.utc(date).format('YYYY-MM-DD')
        },
        pagination: {
          page: 1,
          pageSize: 1
        }
      })
      const res = await getRecords(query)
      if (!res || !res.data || res.data.length === 0) {
        const newRecordRes = await createRecord({
          date: moment.utc(date).toISOString()
        })
        record = newRecordRes.data
      } else {
        record = res.data[0]
      }

      // Create staff record
      const newStaffRecordRes = await createStaffRecord({
        staff: staff?.id,
        attendanceRecord: record.id
      })
      staffRecord = newStaffRecordRes.data
    }
    const body = {
      type: formAddData.isAdd ? StaffCostType.Add : StaffCostType.Minus,
      amount: formAddData.amount,
      description: formAddData.description,
      staffRecord: staffRecord.id
    }
    await createCost(body)
    await searchStaffCosts()
    showSuccess('Thành công', 'Thêm mới thành công')
    setAddNewModal(false)
  }

  const handleEdit = async (formEditData: StaffCostForm) => {
    if (!currentStaffCost) {
      showError('Lỗi', 'Không tìm thấy chi phí')
      return
    }
    const date = get(formEditData, 'date', moment.utc().toISOString())

    const staff = get(formEditData, 'staff', null)
    const filters = {
      attendanceRecord: {
        date: moment.utc(date).format('YYYY-MM-DD')
      }
    } as any
    if (staff) filters.staff = { id: staff.id }
    const query = qs.stringify({
      filters,
      pagination: {
        page: 1,
        pageSize: 1
      },
      populate: ['staff', 'attendanceRecord']
    })
    let staffRecord
    const res = await getStaffRecords(query)
    if (res && res.data && res.data.length > 0) staffRecord = res.data[0]
    else {
      // Check attendance record
      let record
      const query = qs.stringify({
        filters: {
          date: moment.utc(date).format('YYYY-MM-DD')
        },
        pagination: {
          page: 1,
          pageSize: 1
        }
      })
      const res = await getRecords(query)
      if (!res || !res.data || res.data.length === 0) {
        const newRecordRes = await createRecord({
          date: moment.utc(date).toISOString()
        })
        record = newRecordRes.data
      } else {
        record = res.data[0]
      }

      // Create staff record
      const newStaffRecordRes = await createStaffRecord({
        staff: staff?.id,
        attendanceRecord: record.id
      })
      staffRecord = newStaffRecordRes.data
    }

    const body = {
      type: formEditData.isAdd ? StaffCostType.Add : StaffCostType.Minus,
      amount: formEditData.amount,
      content: formEditData.description,
      staffRecord: staffRecord.id
    }
    await updateCost(currentStaffCost.id!, body)
    await searchStaffCosts()
    showSuccess('Thành công', 'Sửa thông tin thành công')
    setAddNewModal(false)
  }

  const handleOnEdit = (staffCost: StaffCost) => {
    setIsEdit(true)
    setCurrentStaffCost(staffCost)
    setAddNewModal(true)
  }

  const handleAddNewClick = () => {
    setIsEdit(false)
    setAddNewModal(true)
  }

  useEffect(() => {
    searchStaffCosts()
  }, [searchStaffCosts, page, docsPerPage])

  return {
    loading,
    columns,
    costs,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setPage,
    setDocsPerPage,
    addNewModal,
    setAddNewModal,
    handleAddNewClick,
    handleAddNew,
    handleEdit,
    isEdit,
    currentStaff: currentStaffCost,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    setCurrentStaff,
    searchStaffCosts,
    currentStaffCost,
    setCurrentStaffCost
  }
}
