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
import { FileStatusSelect } from '@/components/scan/FileStatusSelect'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { InputDataFileStatuses, ScanFileStatuses } from '@/types/file'
import { useFileList } from '@/hooks/data-input-management/file-list/useFileList'
import { Button } from '@/components/common/Button'
import { DatePicker } from 'react-date-picker'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { ReviewInputFileModal } from '@/components/data-input-management/ReviewInputFileModal'

function FileList() {
  const {
    loading,
    users,
    files,
    columns,
    filterStatus,
    filterDate,
    filterUploader,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setFilterDate,
    setFilterStatus,
    setFilterUploader,
    setSearchKey,
    setPage,
    setDocsPerPage,
    handleExportExcel,
    isAdmin,
    isGuest,
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile
  } = useFileList()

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
          <FileStatusSelect
            statuses={InputDataFileStatuses}
            onChange={setFilterStatus}
            value={filterStatus}
          />
        </div>
        <div className="flex flex-col gap-y-2">
          <div className="text-sm font-medium">Ngày thực hiện</div>
          <DatePicker
            onChange={(date) =>
              setFilterDate(date instanceof Date ? date : null)
            }
            value={filterDate?.toISOString()}
            format="dd/MM/yyyy"
            openCalendarOnFocus={false}
            calendarIcon={<CalendarDays size={20} />}
          />
        </div>
        {(isAdmin || isGuest) && (
          <div className="flex flex-col gap-y-2">
            <div className="text-sm font-medium">Người nhập liệu</div>
            <Autocomplete
              size="small"
              fullWidth
              options={users}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(e, value) => {
                if (!value) setFilterUploader(undefined)
                else setFilterUploader(value)
              }}
              value={filterUploader}
              getOptionLabel={(option) => option.username}
              getOptionKey={(option) => option.id}
              renderInput={(params) => (
                <TextField
                  variant="filled"
                  placeholder="Người nhập liệu"
                  hiddenLabel
                  {...params}
                />
              )}
              disableClearable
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
            customClassname="!max-h-[calc(100%-125px-32px)] h-max"
            onRowClick={(row) => handleShowFile(row.original)}
          />
        </>
      )}
    </>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.INPUT_LIST}>
        <MenuLayout>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <ReviewInputFileModal
              show={showFileDialog}
              onClose={() => setShowFileDialog(false)}
              file={showFile}
            />
            <PageContent
              customClassName="p-8"
              title={'Danh sách tài liệu nhập'}
            >
              {content}
            </PageContent>
          </LocalizationProvider>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default FileList
