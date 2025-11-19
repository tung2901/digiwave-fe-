'use client'

import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React from 'react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { CalendarDays, FileDown, Search } from 'lucide-react'
import { Autocomplete } from '@mui/material'
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { FileActionSelect } from '@/components/scan/FileActionSelect'
import { VerifyInputDataFileActions } from '@/types/file'
import { useInputVerificationHistory } from '@/hooks/verification/useInputVerificationHistory'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { Button } from '@/components/common/Button'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import DatePicker from 'react-date-picker'
import moment from 'moment'

function InputVerificationHistory() {
  const {
    users,
    loading,
    files,
    columns,
    filterAction,
    filterDate,
    filterUser,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setFilterDate,
    setFilterAction,
    setFilterUser,
    setSearchKey,
    setPage,
    setDocsPerPage,
    handleExportExcel,
    isAdmin,
    isGuest
  } = useInputVerificationHistory()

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
          <Button className="bg-blue-50" onClick={handleExportExcel}>
            <div className="flex items-center gap-x-2">
              <FileDown size={20} color="#fff" />
              <span className="text-sm text-gray-0 font-medium">
                Xuất Excel
              </span>
            </div>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4">
        <div className="flex flex-col gap-y-2">
          <div className="text-sm font-medium">Trạng thái</div>
          <FileActionSelect
            onChange={setFilterAction}
            value={filterAction}
            actions={VerifyInputDataFileActions}
          />
        </div>
        <div className="flex flex-col gap-y-2">
          <div className="text-sm font-medium">Ngày thực hiện</div>
          <DatePicker
            onChange={(date) =>
              setFilterDate(date instanceof Date ? moment(date) : null)
            }
            value={filterDate?.toISOString()}
            format="dd/MM/yyyy"
            openCalendarOnFocus={false}
            calendarIcon={<CalendarDays size={20} />}
          />
        </div>
        {(isAdmin || isGuest) && (
          <div className="flex flex-col gap-y-2">
            <div className="text-sm font-medium">Người thực hiện</div>
            <Autocomplete
              size="small"
              fullWidth
              options={users}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(e, value) => {
                if (!value) setFilterUser(undefined)
                else setFilterUser(value)
              }}
              value={filterUser}
              getOptionLabel={(option) => option.username}
              getOptionKey={(option) => option.id}
              renderInput={(params) => (
                <TextField
                  variant="filled"
                  placeholder="Người thực hiện"
                  hiddenLabel
                  {...params}
                />
              )}
            />
          </div>
        )}
      </div>
    </div>
  )

  const content = (
    <>
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        <>
          {filters}
          <CommonTable
            data={files}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            enableIndexColumn
            customClassname='!max-h-[calc(100%-125px-32px)] h-max'
          />
        </>
      )}
    </>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.VERIFICATION_INFORMATION_HISTORY}>
        <MenuLayout>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <PageContent customClassName='p-8' title={'Lịch sử kiểm duyệt tài liệu nhập'}>
              {content}
            </PageContent>
          </LocalizationProvider>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default InputVerificationHistory
