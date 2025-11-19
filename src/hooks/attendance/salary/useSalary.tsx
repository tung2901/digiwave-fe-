import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import qs from 'qs'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useLoadingStore } from '@/store/loadingStore'
import { StaffSalaryRecord } from '@/types/attendance'
import { EyeIcon } from 'lucide-react'
import { Moment } from 'moment'
import {
  exportSalaryReport,
  getSalaryRecords
} from '@/request/attendance/record'
import { get } from 'lodash'
import moment from 'moment'
import { formatNumber } from '@/util/helper'

export const useSalary = () => {
  const [records, setRecords] = useState<StaffSalaryRecord[]>([])
  const [loading, setLoading] = useState(false)

  const [searchKey, setSearchKey] = useState('')

  const [startDate, setStartDate] = useState<Moment | null>(
    moment.utc().startOf('month')
  )
  const [endDate, setEndDate] = useState<Moment | null>(
    moment.utc().endOf('month')
  )

  const [showDetailModal, setShowDetailModal] = useState(false)
  const [currentSalaryRecord, setCurrentSalaryRecord] =
    useState<StaffSalaryRecord>()

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const columns: ColumnDef<StaffSalaryRecord>[] = [
    {
      id: 'staff',
      header: 'Nhân sự',
      cell: ({ row }) => {
        return <div>{get(row, 'original.staff.fullName', '--')}</div>
      }
    },
    {
      id: 'basicSalary',
      header: 'Lương cơ bản',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.basicSalary', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'basicOvertimeSalary',
      header: 'Lương cơ bản OT',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.basicOvertimeSalary', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'totalProjectSalary',
      header: 'Lương dự án',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.totalProjectSalary', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'totalAddCost',
      header: 'Tổng phát sinh thêm',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.totalAddCost', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'totalMinusCost',
      header: 'Tổng phát sinh giảm',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.totalMinusCost', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'totalSalary',
      header: 'Tổng cộng',
      cell: ({ row }) => {
        const salary = get(row, 'original.salary.totalSalary', 0)
        return <div>{formatNumber(salary, 0, 0)} VND</div>
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div
          className="cursor-pointer"
          onClick={() => handleShowDetail(row.original)}
        >
          <EyeIcon size={20} color="#5A69CC" />
        </div>
      )
    }
  ]

  const searchSalaryRecords = useDebouncedCallback(async () => {
    showLoading(
      'Đang tổng hợp dữ liệu bảng lương... Thời gian có thể lâu hơn dự kiến, xin vui lòng không tắt trình duyệt'
    )
    try {
      const query = {
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString()
      } as any
      if (searchKey) query.searchKey = searchKey
      const res = await getSalaryRecords(qs.stringify(query))
      if (res) {
        setRecords(res.data)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy bảng lương')
    } finally {
      hideLoading()
    }
  }, 200)

  const handleShowDetail = (record: StaffSalaryRecord) => {
    setCurrentSalaryRecord(record)
    setShowDetailModal(true)
  }

  const handleExportExcel = async () => {
    try {
      showLoading('Đang nén dữ liệu và tải xuống...')
      const query = {
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString()
      } as any
      if (searchKey) query.searchKey = searchKey
      const res = await exportSalaryReport(qs.stringify(query))
      handleDownloadFile(
        `Bảng lương ${startDate?.format('DD-MM-YYYY')} đến ${endDate?.format(
          'DD-MM-YYYY'
        )}.xlsx`,
        res
      )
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

  useEffect(() => {
    searchSalaryRecords()
  }, [])

  return {
    loading,
    columns,
    records,
    searchKey,
    setSearchKey,
    searchSalaryRecords,
    currentSalaryRecord,
    showDetailModal,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    setShowDetailModal,
    handleExportExcel
  }
}
