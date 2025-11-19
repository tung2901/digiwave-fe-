'use client'

import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React from 'react'
import { useFileList } from '@/hooks/scan/file-list/useFileList'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import {
  CalendarDays,
  DownloadIcon,
  FileDown,
  Plus,
  Search,
  SearchIcon
} from 'lucide-react'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { Button } from '@/components/common/Button'
import { MainPageLayout } from '@/components/layout/MainPageLayout'
import { useSalary } from '@/hooks/attendance/salary/useSalary'
import moment from 'moment'
import DatePicker from 'react-date-picker'
import { SalaryDetailModal } from '@/components/attendance/SalaryDetailModal'

function SalaryPage() {
  const {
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
  } = useSalary()

  const filters = (
    <div className="mb-8">
      <div className="flex items-center gap-4 mt-4">
        <TextField
          variant="filled"
          placeholder="Tìm kiếm"
          size="small"
          fullWidth
          hiddenLabel
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
            classes: {
              underline: ''
            }
          }}
          value={searchKey}
          onChange={(e) => {
            setSearchKey(e.target.value)
          }}
          sx={{ backgroundColor: '#FAFAFA' }}
        />
        <DatePicker
          onChange={(date) =>
            setStartDate(date instanceof Date ? moment(date) : null)
          }
          value={startDate?.toISOString()}
          format="dd/MM/yyyy"
          openCalendarOnFocus={false}
          calendarIcon={<CalendarDays size={20} />}
          clearIcon={null}
        />
        <DatePicker
          onChange={(date) =>
            setEndDate(date instanceof Date ? moment(date) : null)
          }
          value={endDate?.toISOString()}
          format="dd/MM/yyyy"
          openCalendarOnFocus={false}
          calendarIcon={<CalendarDays size={20} />}
          clearIcon={null}
        />
        <Button
          className="bg-blue-50 text-white min-w-fit rounded-sm"
          onClick={searchSalaryRecords}
        >
          <SearchIcon className="mr-2" size={16} />
          Tìm kiếm
        </Button>
        <Button
          className="bg-blue-50 text-white min-w-fit rounded-sm"
          onClick={handleExportExcel}
        >
          <DownloadIcon className="mr-2" size={16} />
          Xuất Excel
        </Button>
      </div>
    </div>
  )

  const content = (
    <div className="w-full h-full">
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <>
          {filters}
          <CommonTable
            data={records}
            columns={columns}
            manualPagination={false}
            enableIndexColumn
            customClassname='!max-h-[calc(100%-41px-24px)] h-max'
          />
        </>
      )}
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.ATTENDANCE_SALARY}>
        <SalaryDetailModal
          show={showDetailModal}
          startDate={startDate}
          endDate={endDate}
          salaryRecord={currentSalaryRecord}
          onClose={() => setShowDetailModal(false)}
        />
        <MainPageLayout title={'Bảng lương'}>{content}</MainPageLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default SalaryPage
