'use client'

import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React from 'react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { Plus, Search } from 'lucide-react'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { Button } from '@/components/common/Button'
import { useStaff } from '@/hooks/attendance/staff/useStaff'
import { AddStaffModal } from '@/components/attendance/AddStaffModal'
import { MainPageLayout } from '@/components/layout/MainPageLayout'

function StaffList() {
  const {
    loading,
    staffs,
    columns,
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
    handleAddNewClick,
    handleAddNew,
    handleEdit,
    isEdit,
    currentStaff
  } = useStaff()

  const filters = (
    <div className="mb-8">
      <div className="grid grid-cols-3 gap-4">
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
        />
        <div></div>
        <div className="flex justify-end">
          <Button className="bg-blue-50" onClick={handleAddNewClick}>
            <div className="flex items-center gap-x-2">
              <Plus size={20} color="#fff" />
              <span className="text-sm text-gray-0 font-medium">Thêm mới</span>
            </div>
          </Button>
        </div>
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
            data={staffs}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            enableIndexColumn
            customClassname='!max-h-[calc(100%-40px-24px)] h-max'
          />
        </>
      )}
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.ATTENDANCE_STAFF}>
        <MainPageLayout title={'Danh sách nhân sự'}>
          <AddStaffModal
            show={addNewModal}
            onClose={() => setAddNewModal(false)}
            onAdd={handleAddNew}
            onEdit={handleEdit}
            staff={currentStaff}
            isEdit={isEdit}
          />
          {content}
        </MainPageLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default StaffList
