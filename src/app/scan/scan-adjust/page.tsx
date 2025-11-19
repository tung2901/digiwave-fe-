'use client'

import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React, { useMemo } from 'react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { CommonTable } from '@/components/common/CommonTable'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import {
  Download,
  LucideRefreshCw,
  MoreVertical,
  Search,
  Trash2,
  Upload
} from 'lucide-react'
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import 'react-date-picker/dist/DatePicker.css'
import 'react-calendar/dist/Calendar.css'
import { PDFViewerDialog } from '@/components/common/PDFViewerDialog'
import { NoData } from '@/components/common/NoData'
import { useScanAdjust } from '@/hooks/scan/scan-adjust/useScanAdjust'
import { FileGridItem } from '@/components/scan/FileGridItem'
import { Dropdown, MenuItem, MenuOption } from '@/components/common/Dropdown'
import { FilesActions } from '@/hooks/scan/scan-file/useScanActions'
import { FilesActionResultModal } from '@/components/scan/FilesActionResultModal'
import { Drawer } from '@/components/common/Drawer'
import { UploadFileDrawer } from '@/components/scan/UploadFileDrawer'
import { useScanStore } from '@/store/scan/scanStore'
import { CreateFileDialog } from '@/components/scan/CreateFileDialog'
import { get } from 'lodash'
import Paginator from '@/components/common/Paginator'

function ScanAdjust() {
  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])

  const {
    //from scan actions hook
    onChooseFileUpload,
    fileOptions,
    loadingActions,
    selectedFiles,
    loadingFiles,
    handleSelectAllFiles,
    handleDeselectAllFiles,
    handleSelectFile,
    handleOnFileMenuClick,
    handleActionsByType,
    dialogState,
    clearAllModals,
    successFiles,
    fileActionErrors,
    adjustFileOptions,
    handleEditFolder,
    currentFileOrFolderName,
    currentFolder,
    loading,
    files,
    filePage,
    totalFiles,
    totalFilePage,
    setFilePage,
    filteredFiles,
    errorFiles,
    columns,
    searchKey,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setFilterUploader,
    setSearchKey,
    setPage,
    setDocsPerPage,
    handleShowFile,
    showFile,
    showFileDialog,
    setShowFileDialog,
    searchFilesKey,
    setSearchFilesKey,
    handleOnErrorFileClick,
    handleRefresh,
    handleReUploadFile,
    handleUpload,
    currentFile
  } = useScanAdjust()

  const fileActions: MenuOption[] = useMemo(
    () => [
      {
        label: 'Tải xuống',
        onClick: () => handleActionsByType(FilesActions.DOWNLOAD),
        icon: <Download size={16} color="#7D7D80" />
      },
      {
        label: 'Xoá',
        onClick: () => handleActionsByType(FilesActions.DELETE),
        icon: <Trash2 size={16} color="#7D7D80" />,
        divider: true
      }
    ],
    [handleActionsByType]
  )

  const handleEditFileName = async (name: string) => {
    await handleEditFolder(name)
    await handleRefresh()
  }

  const buildFilesContent = useMemo(() => {
    if (loading) {
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    } else if (!files || files.length === 0) {
      return (
        <div>
          <NoData title="Chưa chọn file hoặc thư mục rỗng"></NoData>
        </div>
      )
    } else {
      return (
        <div className="flex flex-col h-full overflow-y-hidden">
          <div className="flex items-stretch text-sm border-b border-gray-20">
            <MenuItem
              className="py-3"
              icon={<LucideRefreshCw size={16} color="#7D7D80" />}
              label="Làm mới"
              onClick={handleRefresh}
            ></MenuItem>
            <MenuItem
              label={'Tải lên file'}
              icon={<Upload size={16} color="#7D7D80" />}
              className="py-3"
              isFileInput
              isMultiple
              onFileChange={(files) => handleUpload(files, false)}
            />
            <div className="p-3 cursor-pointer" onClick={handleSelectAllFiles}>
              Chọn tất cả trong trang
            </div>
            {Object.keys(selectedFiles).length > 0 && (
              <Dropdown data={fileActions}>
                <div className="flex items-center gap-x-1 p-3">
                  <MoreVertical size={16} color="#7D7D80" />
                  <div>Thao tác khác</div>
                </div>
              </Dropdown>
            )}
          </div>
          <div className="border-b border-gray-20 min-h-10 flex flex-wrap gap-x-2 items-center p-4 text-sm">
            <span className="min-w-fit">File đang chọn:</span>
            <span className="font-medium">{get(currentFile, 'path', '')}</span>
          </div>
          <div className="p-4 overflow-y-hidden h-[calc(100%-45px)]">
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
              value={searchFilesKey}
              onChange={(e) => {
                setSearchFilesKey(e.target.value)
              }}
            />
            {loadingFiles || loadingActions ? (
              <div className="w-full pt-10 flex flex-col justify-center items-center">
                <LottieAnim width={256} height={256} />
                <div className="text-xl -mt-10">Đang tải dữ liệu</div>
              </div>
            ) : (
              <div className="gap-4 flex flex-wrap mt-6 min-h-fit max-h-[calc(100%-40px)] overflow-y-auto">
                {filteredFiles &&
                  filteredFiles.map((file, index) => (
                    <FileGridItem
                      key={index}
                      file={file}
                      actions={adjustFileOptions}
                      onDoubleClick={handleShowFile}
                      showCheckbox={!file.isFolder}
                      onCheckboxChange={handleSelectFile}
                      isChecked={!!selectedFiles[file.id!]}
                      onMenuClick={handleOnFileMenuClick}
                    ></FileGridItem>
                  ))}
              </div>
            )}
          </div>
          <div className="my-4">
            <Paginator
              currentPage={filePage}
              totalPages={totalFilePage}
              onPageChange={setFilePage}
              showPreviousNext
            />
          </div>
          {Object.keys(selectedFiles).length > 0 && (
            <div className="flex justify-between items-center p-3 border-t border-gray-20 mt-4">
              <div className="text-xs font-medium">
                Đã chọn {Object.keys(selectedFiles).length}
              </div>
              <div
                className="text-xs text-gray-70 cursor-pointer"
                onClick={handleDeselectAllFiles}
              >
                Bỏ chọn tất cả
              </div>
            </div>
          )}
        </div>
      )
    }
  }, [
    adjustFileOptions,
    currentFile,
    currentFolder,
    fileActions,
    filePage,
    files,
    filteredFiles,
    handleDeselectAllFiles,
    handleOnFileMenuClick,
    handleRefresh,
    handleSelectAllFiles,
    handleSelectFile,
    handleShowFile,
    loading,
    onChooseFileUpload,
    searchFilesKey,
    selectedFiles,
    setFilePage,
    setSearchFilesKey,
    totalFilePage
  ])

  const buildFileListContent = useMemo(() => {
    return (
      <div>
        <div className="grid grid-cols-2 gap-4 p-8">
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
        </div>
        <div className="border-y border-gray-20">
          <CommonTable
            data={errorFiles}
            columns={columns}
            page={page}
            totalPage={totalPage}
            totalDocs={totalDocs}
            docsPerPage={docsPerPage}
            onPageChange={setPage}
            onPageSizeChange={setDocsPerPage}
            onRowClick={(row: any) => handleOnErrorFileClick(row.original)}
            disableBorder
          />
        </div>
      </div>
    )
  }, [
    columns,
    docsPerPage,
    errorFiles,
    handleOnErrorFileClick,
    page,
    searchKey,
    setDocsPerPage,
    setPage,
    setSearchKey,
    totalDocs,
    totalPage
  ])

  const buildContent = useMemo(
    () => (
      <div className="grid grid-cols-10 h-full divide-x overflow-y-hidden">
        <div className="col-span-6">{buildFileListContent}</div>
        <div className="col-span-4 h-full overflow-y-hidden">
          {buildFilesContent}
        </div>
      </div>
    ),
    [buildFileListContent, buildFilesContent]
  )

  const content = (
    <div className="w-full h-full overflow-hidden">
      {loading ? (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      ) : (
        buildContent
      )}
    </div>
  )
  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SCAN_ADJUST}>
        <MenuLayout>
          <LocalizationProvider dateAdapter={AdapterMoment}>
            <Drawer
              drawerOpen={drawer}
              toggleDrawer={() => setDrawer(false)}
              drawerContent={<UploadFileDrawer></UploadFileDrawer>}
              isPersist
            >
              <CreateFileDialog
                show={dialogState.editFile}
                loading={loading}
                onClick={handleEditFileName}
                onClose={clearAllModals}
                currentName={currentFileOrFolderName}
                isFolder={false}
              />
              <PDFViewerDialog
                file={showFile}
                show={showFileDialog}
                onClose={() => setShowFileDialog(false)}
                onReUpload={handleReUploadFile}
              />
              <FilesActionResultModal
                show={dialogState.filesActionResult}
                successUnits={successFiles}
                fileErrors={fileActionErrors}
                onClose={clearAllModals}
              />
              <PageContent customClassName="" title={'Hiệu chỉnh tài liệu'}>
                {content}
              </PageContent>
            </Drawer>
          </LocalizationProvider>
        </MenuLayout>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default ScanAdjust
