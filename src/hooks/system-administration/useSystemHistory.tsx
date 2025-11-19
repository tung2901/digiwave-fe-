import { ALL_OPTION } from '@/const/default'
import { getSystemLogs } from '@/request/system-admin/systemLog'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileLog } from '@/types/file'
import { SystemLog, SystemLogStatus } from '@/types/system'
import { ColumnDef } from '@tanstack/react-table'
import classNames from 'classnames'
import { filter, isEmpty, set } from 'lodash'
import moment, { Moment } from 'moment'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

export const useSystemHistory = () => {
  const [files, setFiles] = useState<FileLog[]>([])
  const [loading, setLoading] = useState(false)

  const [searchKey, setSearchKey] = useState('')
  const [filterStatus, setFilterStatus] = useState(ALL_OPTION.value)
  const [filterDate, setFilterDate] = useState<Moment | null>()

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(10)

  const showError = useSnackBarStore((state) => state.error)

  const columns: ColumnDef<SystemLog>[] = [
    {
      accessorKey: 'username',
      header: 'Tên file',
      cell: (info: any) => (
        <span className="text-truncate">{info.getValue()}</span>
      )
    },
    {
      accessorKey: 'createdAt',
      header: 'Thời gian',
      cell: (info: any) => (
        <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
      )
    },
    {
      accessorKey: 'ipAddress',
      header: 'Địa chỉ IP'
    },

    {
      header: 'Trạng thái',
      cell: ({ row }) => (
        <div
          className={classNames(
            row.original.status === SystemLogStatus.SUCCESS
              ? 'bg-[#78A7FF]'
              : 'bg-red-500',
            'text-white text-xs rounded-full flex justify-center items-center py-1 w-fit px-3'
          )}
        >
          {row.original.status === SystemLogStatus.SUCCESS
            ? 'Đăng nhập thành công'
            : 'Lỗi đăng nhập'}
        </div>
      )
    }
  ]

  const searchFiles = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const filters = []
      if (searchKey)
        filters.push({
          $or: [
            { username: { $contains: searchKey } },
            { ipAddress: { $contains: searchKey } }
          ]
        })
      if (filterStatus && filterStatus !== ALL_OPTION.value)
        filters.push({ status: { $eq: filterStatus } })
      if (filterDate) {
        const startDate = moment(filterDate).startOf('day').toISOString()
        const endDate = moment(filterDate).endOf('day').toISOString()
        filters.push({ createdAt: { $gte: startDate, $lte: endDate } })
      }

      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['createdAt:desc'],
        populate: ['folder']
      })
      const res = await getSystemLogs(query)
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
    searchFiles()
  }, [searchKey, searchFiles, page, docsPerPage, filterStatus, filterDate])

  return {
    loading,
    columns,
    files,
    searchKey,
    filterDate,
    filterStatus,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setFilterDate,
    setFilterStatus,
    setPage,
    setDocsPerPage
  }
}
