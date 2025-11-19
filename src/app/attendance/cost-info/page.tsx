'use client'

import React from 'react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import { CalendarDays, Plus, Search, SearchIcon } from 'lucide-react'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { Button } from '@/components/common/Button'
import { AddCostModal } from '@/components/attendance/AddCostModal'
import { MainPageLayout } from '@/components/layout/MainPageLayout'
import { useCostInfo } from '@/hooks/attendance/cost-info/useCostInfo'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import DatePicker from 'react-date-picker'
import moment from 'moment'

function StaffList() {
  const {
    loading,
    costs,
    columns,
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
    currentStaff,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    setCurrentStaff,
    searchStaffCosts,
    currentStaffCost,
    setCurrentStaffCost
  } = useCostInfo()

  const filters = (
    <div className="mb-8">
      <div className="flex gap-4">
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
          onClick={searchStaffCosts}
        >
          <SearchIcon className="mr-2" size={16} />
          Tìm kiếm
        </Button>
        <Button
          className="bg-blue-50 min-w-fit rounded-sm"
          onClick={handleAddNewClick}
        >
          <div className="flex items-center gap-x-2">
            <Plus size={20} color="#fff" />
            <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
          </div>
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
            data={costs}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            enableIndexColumn
            customClassname='!max-h-[calc(100%-41px-24px)] h-max'
          />
        </>
      )}
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.ATTENDANCE_CHECK}>
        <MainPageLayout title={'Danh sách chi phí phát sinh'}>
          <AddCostModal
            show={addNewModal}
            onClose={() => setAddNewModal(false)}
            onAdd={handleAddNew}
            onEdit={handleEdit}
            staffCost={currentStaffCost}
            isEdit={isEdit}
          />
          {content}
        </MainPageLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default StaffList
