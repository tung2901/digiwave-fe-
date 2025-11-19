import { StatusChip } from '@/components/common/StatusChip'
import { ALL_OPTION, DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileType } from '@/types/file'
import { fileStatusToLabel, formatFileSize } from '@/util/file'
import { localStorageHelper } from '@/util/local-storage'
import { ColumnDef } from '@tanstack/react-table'
import { get, set } from 'lodash'
import moment, { Moment } from 'moment'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import Image from 'next/image'
import { User } from '@/types/user'
import { getUsers } from '@/request/user'
import { useLoadingStore } from '@/store/loadingStore'
import { exportFileListExcel, getStoreUnits } from '@/request/storeUnit'
import { useProject } from '@/hooks/project/useProject'
import { useUserStore } from '@/store/user/userStore'
import { truncateString } from '@/lib/utils'
import { StoreUnit } from '@/types/storeUnit'
import { PROJECT_ID_KEY } from '@/const/project'

export const useFileList = () => {
  const [files, setFiles] = useState<FileType[]>([])
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<User[]>([])

  const [searchKey, setSearchKey] = useState('')
  const [filterStatus, setFilterStatus] = useState(ALL_OPTION.value)
  const [filterDate, setFilterDate] = useState<Moment | null>()
  const [filterUploader, setFilterUploader] = useState<User>()

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  //show file
  const [showFile, setShowFile] = useState<StoreUnit>()
  const [showFileDialog, setShowFileDialog] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const { isAdmin, isGuest } = useProject()

  const currentUser = useUserStore((state) => state.user)

  const showError = useSnackBarStore((state) => state.error)

  const columns: ColumnDef<FileType>[] = [
    {
      header: 'STT',
      cell: ({ row }) => <span>{row.index + 1}</span>
    },
    {
      accessorKey: 'name',
      header: 'Tên file',
      cell: (info: any) => (
        <span className="text-truncate">{info.getValue()}</span>
      ),
      size: 280
    },
    {
      accessorKey: 'isCover',
      header: 'Bìa',
      cell: ({ row }) => {
        const isCover = get(row, 'original.isCover', false)
        return (
          isCover && (
            <Image
              src="/icons/check-circle.svg"
              alt="warning"
              height={16}
              width={16}
            />
          )
        )
      }
    },
    {
      accessorKey: 'status',
      header: 'Trạng thái',
      cell: (info: any) => (
        // <div className="font-medium">{fileStatusToLabel(info.getValue())}</div>
        <StatusChip status={info.getValue()} />
      ),
      size: 190
    },
    {
      accessorKey: 'size',
      header: 'Kích thước',
      cell: (info: any) => formatFileSize(info.getValue())
    },
    {
      id: 'path',
      header: 'Vị trí',
      cell: ({ row }: any) =>
        truncateString(
          get(row, 'original.path', '--'),
          get(row, 'original.path', '--')?.length - 1 || 0,
          12,
          12
        )
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngày tạo',
      cell: (info: any) => (
        <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
      )
    },
    {
      header: 'Người upload',
      cell: ({ row }) => <span>{get(row, 'original.uploader.username')}</span>
    }
  ]

  const fetchAllUsers = async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
      const filters = []
      filters.push({
        blocked: {
          $eq: false
        },
        projects: {
          id: {
            $eq: projectId
          }
        }
      })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        start: 0,
        limit: 1000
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

  const handleShowFile = (file: StoreUnit) => {
    if (!file) return
    setShowFile(file)
    setShowFileDialog(true)
  }

  const handleExportExcel = async () => {
    try {
      showLoading('Đang nén dữ liệu và tải xuống...')
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters = [
        {
          project: { id: { $eq: projectId } }
        }
      ] as any[]
      if (searchKey) filters.push({ name: { $contains: searchKey } })
      if (filterStatus && filterStatus != 'all')
        filters.push({ status: { $eq: filterStatus } })
      else
        filters.push({
          $or: [
            {
              $and: [{ status: { $eq: 'SCAN' } }, { cloneTo: { $null: true } }]
            },
            { status: { $eq: 'PENDING_VERIFICATION_SCAN' } },
            { status: { $eq: 'VERIFICATION_SCAN' } },
            { status: { $eq: 'DONE_SCAN' } }
          ]
        })
      if (filterDate) {
        const startDate = moment(filterDate).startOf('day').toISOString()
        const endDate = moment(filterDate).endOf('day').toISOString()
        filters.push({ createdAt: { $gte: startDate, $lte: endDate } })
      }
      if (filterUploader)
        filters.push({ uploader: { id: { $eq: filterUploader.id } } })
      const query = qs.stringify({
        where: {
          $and: filters
        }
      })
      const res = await exportFileListExcel(query)
      handleDownloadFile('Danh sách tài liệu scan.xlsx', res)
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

  const searchFiles = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters = [
        {
          project: { id: { $eq: projectId } }
        }
      ] as any[]
      if (searchKey) filters.push({ name: { $contains: searchKey } })
      if (filterStatus && filterStatus != 'all')
        filters.push({ status: { $eq: filterStatus } })
      else
        filters.push({
          $or: [
            {
              $and: [{ status: { $eq: 'SCAN' } }, { cloneTo: { $null: true } }]
            },
            // { status: { $eq: 'SCAN' } },
            { status: { $eq: 'PENDING_VERIFICATION_SCAN' } },
            { status: { $eq: 'VERIFICATION_SCAN' } },
            { status: { $eq: 'DONE_SCAN' } }
          ]
        })
      if (filterDate) {
        const startDate = moment(filterDate).startOf('day').toISOString()
        const endDate = moment(filterDate).endOf('day').toISOString()
        filters.push({ createdAt: { $gte: startDate, $lte: endDate } })
      }
      if (filterUploader)
        filters.push({ uploader: { id: { $eq: filterUploader.id } } })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['updatedAt:desc', 'createdAt:desc'],
        populate: ['uploader', 'userInput']
      })
      const res = await getStoreUnits(query)
      if (res) {
        setFiles(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
      //TODO: Get total page and total docs from meta
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách file')
    } finally {
      setLoading(false)
    }
  }, 500)

  useEffect(() => {
    searchFiles()
  }, [
    searchKey,
    filterStatus,
    filterDate,
    filterUploader,
    searchFiles,
    page,
    docsPerPage
  ])

  useEffect(() => {
    if (!isAdmin && !isGuest && currentUser) {
      setFilterUploader(currentUser)
    }
    fetchAllUsers()
  }, [isAdmin, currentUser, isGuest])

  return {
    users,
    loading,
    columns,
    files,
    searchKey,
    filterDate,
    filterStatus,
    filterUploader,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setFilterStatus,
    setFilterDate,
    setFilterUploader,
    setPage,
    setDocsPerPage,
    handleExportExcel,
    isAdmin,
    isGuest,
    //show file
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile
  }
}
