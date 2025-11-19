import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileType } from '@/types/file'
import { localStorageHelper } from '@/util/local-storage'
import { ColumnDef } from '@tanstack/react-table'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useLoadingStore } from '@/store/loadingStore'
import { getStoreUnits } from '@/request/storeUnit'
import { useUserStore } from '@/store/user/userStore'
import { AttendanceTask } from '@/types/attendance'
import { createTask, getTasks, updateTask } from '@/request/attendance/task'
import { get, set } from 'lodash'
import { Edit } from 'lucide-react'

export const useTask = () => {
  const [tasks, setTasks] = useState<AttendanceTask[]>([])
  const [loading, setLoading] = useState(true)

  const [searchKey, setSearchKey] = useState('')

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [addNewModal, setAddNewModal] = useState(false)
  const [currentTask, setCurrentTask] = useState<AttendanceTask>()
  const [isEdit, setIsEdit] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const columns: ColumnDef<AttendanceTask>[] = [
    {
      accessorKey: 'name',
      header: 'Công việc'
    },
    {
      accessorKey: 'requirement',
      header: 'Định mức / 8h'
    },
    {
      accessorKey: 'unit',
      header: 'Đơn vị'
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

  const searchTasks = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = []
      if (searchKey) filters.push({ name: { $contains: searchKey } })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['updatedAt:desc', 'createdAt:desc']
      })
      const res = await getTasks(query)
      if (res) {
        setTasks(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách công việc')
    } finally {
      setLoading(false)
    }
  }, 200)

  const handleAddNew = async (formAddData: Partial<AttendanceTask>) => {
    const query = {
      data: formAddData
    }
    const res = await createTask(query)
    await searchTasks()
    showSuccess('Thành công', 'Thêm mới thành công')
    setAddNewModal(false)
  }

  const handleEdit = async (formEditData: Partial<AttendanceTask>) => {
    if (!currentTask) {
      showError('Lỗi', 'Không tìm thấy công việc')
      return
    }
    const query = {
      data: formEditData
    }
    const res = await updateTask(currentTask.id, query)
    await searchTasks()
    showSuccess('Thành công', 'Sửa thông tin thành công')
    setAddNewModal(false)
  }

  const handleOnEdit = (staff: AttendanceTask) => {
    setIsEdit(true)
    setCurrentTask(staff)
    setAddNewModal(true)
  }

  const handleAddNewClick = () => {
    setIsEdit(false)
    setAddNewModal(true)
  }

  useEffect(() => {
    searchTasks()
  }, [searchKey, searchTasks, page, docsPerPage])

  return {
    loading,
    columns,
    files: tasks,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setPage,
    setDocsPerPage,
    addNewModal,
    setAddNewModal,
    handleAddNew,
    handleEdit,
    handleOnEdit,
    handleAddNewClick,
    currentTask,
    isEdit
  }
}
