import { ActionChip } from '@/components/common/ActionChip'
import { ALL_OPTION, DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { exportHistoryListExcel, getFileLogs } from '@/request/file'
import { getUsers } from '@/request/user'
import { useLoadingStore } from '@/store/loadingStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import {
  FileLog,
  LOG_TYPE,
  ScanFileActions,
  VerifyInputDataFileActions,
  VerifyScanFileActions
} from '@/types/file'
import { User } from '@/types/user'
import { fileActionToLabel } from '@/util/file'
import { localStorageHelper } from '@/util/local-storage'
import { getDirectoryPath } from '@/util/path'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import moment, { Moment } from 'moment'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useProject } from '../project/useProject'
import { useUserStore } from '@/store/user/userStore'
import { truncateString } from '@/lib/utils'

export const useInputVerificationHistory = () => {
  const [files, setFiles] = useState<FileLog[]>([])
  const [loading, setLoading] = useState(true)

  const [searchKey, setSearchKey] = useState('')
  const [filterAction, setFilterAction] = useState(ALL_OPTION.value)
  const [filterDate, setFilterDate] = useState<Moment | null>()
  const [filterUser, setFilterUser] = useState<User>()
  const [users, setUsers] = useState<User[]>([])

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const { isAdmin, isGuest } = useProject()
  const currentUser = useUserStore((state) => state.user)

  const showError = useSnackBarStore((state) => state.error)

  const columns: ColumnDef<FileLog>[] = [
    {
      accessorKey: 'fileName',
      header: 'Tên file',
      cell: ({ row }) => {
        return (
          <span className="text-truncate">
            {get(row, 'original.name') ??
              get(row, 'original.storeUnit.name', '--')}
          </span>
        )
      }
    },
    {
      accessorKey: 'action',
      header: 'Hành động',
      cell: (info: any) => <span>{fileActionToLabel(info.getValue())}</span>
    },
    {
      accessorKey: 'path',
      header: 'Vị trí',
      cell: ({ row }) => {
        return truncateString(
          get(row, 'original.path', '--') ||
            get(row, 'original.storeUnit.path', '--'),
          get(row, 'original.path', '--')?.length - 1 ||
            get(row, 'original.storeUnit.path', '--')?.length - 1 ||
            0,
          12,
          12
        )
      }
    },
    {
      accessorKey: 'time',
      header: 'Ngày thực hiện',
      cell: (info: any) => (
        <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
      )
    },
    {
      accessorKey: 'user',
      header: 'Người thực hiện',
      cell: ({ row }) => {
        return <span>{get(row, 'original.user.username', '--')}</span>
      }
    }
  ]

  const fetchAllUsers = async () => {
    setLoading(true)
    try {
      const query = qs.stringify({
        limit: 1000,
        start: 0
      })
      const res = await getUsers(query)
      setUsers(res)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách người dùng')
    } finally {
      setLoading(false)
    }
  }

  const handleExportExcel = async (isFolder = true) => {
    try {
      showLoading('Đang nén dữ liệu và tải xuống...')
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters = [
        {
          storeUnit: { project: { id: { $eq: projectId } } }
        }
      ] as any
      if (searchKey) filters.push({ fileName: { $contains: searchKey } })
      if (filterAction && filterAction != 'all')
        filters.push({ action: { $eq: filterAction } })
      else filters.push({ action: { $in: VerifyInputDataFileActions } })
      if (filterDate) {
        const startDate = moment(filterDate).startOf('day').toISOString()
        const endDate = moment(filterDate).endOf('day').toISOString()
        filters.push({ time: { $gte: startDate, $lte: endDate } })
      }
      if (filterUser) filters.push({ user: { id: { $eq: filterUser.id } } })
      const query = qs.stringify({
        where: {
          $and: filters
        }
      })
      const res = await exportHistoryListExcel(query)
      handleDownloadFile('Lịch sử scan tài liệu.xlsx', res)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải xuống!')
    } finally {
      hideLoading()
    }
  }

  const handleDownloadFile = (fileName: string, blob: any) => {
    const pdfUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = fileName // specify the filename
    link.click()
  }

  const searchLogs = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters = [
        {
          storeUnit: { project: { id: { $eq: projectId } } }
        }
      ] as any
      if (searchKey)
        filters.push({
          $or: [
            { name: { $contains: searchKey } },
            { path: { $contains: searchKey } }
          ]
        })
      if (filterAction && filterAction != 'all')
        filters.push({ action: { $eq: filterAction } })
      else filters.push({ action: { $in: VerifyInputDataFileActions } })
      if (filterDate) {
        const startDate = moment(filterDate).startOf('day').toISOString()
        const endDate = moment(filterDate).endOf('day').toISOString()
        filters.push({ time: { $gte: startDate, $lte: endDate } })
      }
      if (filterUser) filters.push({ user: { id: { $eq: filterUser.id } } })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['time:desc'],
        populate: ['user', 'storeUnit']
      })
      const res = await getFileLogs(query)
      if (res) {
        setFiles(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách file')
    } finally {
      setLoading(false)
    }
  }, 500)

  useEffect(() => {
    searchLogs()
  }, [
    searchKey,
    filterAction,
    filterDate,
    filterUser,
    searchLogs,
    page,
    docsPerPage
  ])

  useEffect(() => {
    if (!isAdmin && !isGuest && currentUser) {
      setFilterUser(currentUser)
    }
    fetchAllUsers()
  }, [currentUser, isAdmin, isGuest])

  return {
    handleExportExcel,
    loading,
    columns,
    files,
    searchKey,
    filterDate,
    filterAction,
    filterUser,
    users,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setFilterDate,
    setFilterAction,
    setFilterUser,
    setPage,
    setDocsPerPage,
    isAdmin,
    isGuest
  }
}
