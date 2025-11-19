'use client'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { Button } from '@/components/common/Button'
import { Divider } from '@/components/common/Divider'
import { Dropdown, MenuOption } from '@/components/common/Dropdown'
import { FileTree } from '@/components/common/FileTree'
import { NoData } from '@/components/common/NoData'
import { PDFViewerDialog } from '@/components/common/PDFViewerDialog'
import { UserAvatar } from '@/components/common/UserAvatar'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { ProjectProvider } from '@/components/hoc/ProjectProvider'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { PageContent } from '@/components/layout/PageContent'
import { AdjustFolderResultModal } from '@/components/scan/AdjustFolderResultModal'
import { CreateFileDialog } from '@/components/scan/CreateFileDialog'
import { FileGridItem } from '@/components/scan/FileGridItem'
import { FilesActionResultModal } from '@/components/scan/FilesActionResultModal'
import { MoveFileDialog } from '@/components/scan/MoveFileDialog'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { useAdjustFolderTree } from '@/hooks/scan/adjust-folder-tree/useAdjustFolderTree'
import { FilesActions } from '@/hooks/scan/scan-file/useScanActions'
import { cn } from '@/lib/utils'
import { ROLE_CODE } from '@/types/applicationRole'
import { FileStatus } from '@/types/file'
import { get, set } from 'lodash'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FolderPen,
  FolderSearch,
  FoldersIcon,
  LayoutGridIcon,
  LayoutListIcon,
  LucideFolderInput,
  MoreVertical,
  Trash2
} from 'lucide-react'
import { useRouter } from '@/hooks/custom/useRouter'
import React, { useState } from 'react'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { useScanStore } from '@/store/scan/scanStore'
import { Drawer } from '@/components/common/Drawer'
import { UploadFileDrawer } from '@/components/scan/UploadFileDrawer'
import Paginator from '@/components/common/Paginator'
import { LottieAnim } from '@/components/common/LottieAnim'
import classNames from 'classnames'
import { FileListItem } from '@/components/scan/FileListItem'

const AdjustFolderTree = () => {
  const {
    userAutocompleteModal,
    setUserAutocompleteModal,
    setShowFileModal,
    handleItemDoubleClick,
    showFile,
    showFileModal,
    //scanner
    scanners,
    changeScanner,
    currentScanner,
    currentScannerFolder,
    scannerLoading,
    scannerBreadcrumbs,
    scannerTree,
    scannerFiles,
    scannerLoadingNodes,
    scannerFilePage,
    scannerLoadingFiles,
    scannerTotalFilePage,
    scannerOpenNodes,
    scannerSetOpenNode,
    scannerSetFilePage,
    handleScannerFolderClick,
    handleSelectScannerFile,
    handleSelectAllScannerFiles,
    handleDeselectAllScannerFiles,
    selectedScannerFiles,
    setCurrentScannerFolder,
    //admin
    adminTree,
    adminBreadcrumbs,
    adminFiles,
    adminFilePage,
    adminLoadingFiles,
    adminSetFilePage,
    currentAdminFolder,
    selectedAdminFiles,
    adminLoading,
    adminLoadingNodes,
    adminTotalFilePage,
    adminOpenNodes,
    adminSetOpenNode,
    handleAdminFolderClick,
    handleSelectAdminFile,
    handleDeselectAllAdminFiles,
    handleSelectAllAdminFiles,
    setCurrentAdminFolder,
    adminFileOptions,
    adminFolderOptions,
    adminDialogState,
    clearAdminModals,
    handleCreateAdminFolder,
    handleChangeAdminName,
    handleMoveOrCopyAdmin,
    handleRefreshAdmin,
    handleDownloadAdmin,
    handleEditAdminFile,
    handleConfirmDeleteAdminFolder,
    handleReUploadAdminFile,
    handleFetchAdminFolder,
    selectedAdminPath,
    setSelectedAdminPath,
    isAdminCopy,
    isOperatingAdminFolder,
    currentAdminFileOrFolderName,
    clonedFiles,
    cloneErrors,
    cloneResultModal,
    setCloneResultModal,
    handleCloneFiles,
    handleAdminFileMenuClick,
    handleAdminActionsByType,
    adminFileActionErrors,
    adminSuccessFiles,
    handleCloneFolder,
    isAdminGrid,
    isScannerGrid,
    handleSwitchLayout
  } = useAdjustFolderTree()

  const [drawer, setDrawer] = useScanStore((state) => [
    state.drawer,
    state.setDrawer
  ])

  const router = useRouter()

  const handleBackClick = () => {
    router.back()
  }

  const userAutocomplete = (
    <Popover
      open={userAutocompleteModal}
      onOpenChange={setUserAutocompleteModal}
    >
      <PopoverTrigger asChild>
        <div className="flex items-center justify-between cursor-pointer">
          <div className="grow flex items-center gap-x-2.5">
            <UserAvatar url={get(currentScanner, 'avatar.url')} size={30} />
            <div>
              <div className="text-sm font-semibold">
                {currentScanner?.fullName ??
                  currentScanner?.username ??
                  'Chọn người tải lên'}
              </div>
              {currentScanner && (
                <div className="text-xs opacity-50">
                  @{currentScanner?.username}
                </div>
              )}
            </div>
          </div>
          <ChevronDown color="#969699" size={16} />
        </div>
      </PopoverTrigger>
      <PopoverContent className="p-0 bg-white">
        <Command>
          <CommandInput placeholder="Tìm người tải lên" />
          <CommandList>
            <CommandEmpty>Không có dữ liệu</CommandEmpty>
            <CommandGroup>
              {scanners.map((scanner) => (
                <CommandItem
                  key={scanner.id}
                  value={scanner.username.toString()}
                  onSelect={() => {
                    changeScanner(scanner.id.toString())
                    setUserAutocompleteModal(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      currentScanner && currentScanner.id === scanner.id
                        ? 'opacity-100'
                        : 'opacity-0'
                    )}
                  />
                  {scanner.username}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )

  const renderScannerFiles = () => {
    if (scannerLoading || scannerLoadingFiles)
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    else if (
      !currentScannerFolder ||
      !scannerFiles ||
      scannerFiles.length === 0
    )
      return <NoData title="Thư mục trống" />
    else
      return isScannerGrid ? (
        <div className="flex flex-wrap gap-4 overflow-y-auto h-fit">
          {scannerFiles.map((file, index) => (
            <FileGridItem
              key={index}
              file={file}
              showActions={false}
              showCheckbox={true}
              onCheckboxChange={handleSelectScannerFile}
              isChecked={!!selectedScannerFiles[file.id!]}
              onDoubleClick={handleItemDoubleClick}
              showError={!!cloneErrors[file.id!]}
            ></FileGridItem>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-y-4">
          {scannerFiles &&
            scannerFiles.map((file, index) => (
              <FileListItem
                key={index}
                file={file}
                onDoubleClick={handleItemDoubleClick}
                showActions={false}
                showCheckbox={true}
                onCheckboxChange={handleSelectScannerFile}
                isChecked={!!selectedScannerFiles[file.id!]}
              ></FileListItem>
            ))}
        </div>
      )
  }

  const renderAdminFiles = () => {
    if (adminLoading || adminLoadingFiles)
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    else if (!currentAdminFolder || !adminFiles || adminFiles.length === 0)
      return <NoData title="Thư mục trống" />
    else
      return isAdminGrid ? (
        <div className="flex flex-wrap gap-4 overflow-y-auto h-fit">
          {adminFiles.map((file, index) => (
            <FileGridItem
              key={index}
              file={file}
              // actions={file.isFolder ? adminFolderOptions : adminFileOptions}
              onDoubleClick={handleItemDoubleClick}
              // onMenuClick={handleAdminFileMenuClick}
              onCheckboxChange={handleSelectAdminFile}
              isChecked={!!selectedAdminFiles[file.id!]}
              showActions={false}
              showStatusColor
              showCheckbox
            ></FileGridItem>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-y-4">
          {adminFiles &&
            adminFiles.map((file, index) => (
              <FileListItem
                key={index}
                file={file}
                onDoubleClick={handleItemDoubleClick}
                showActions={false}
                showCheckbox={true}
                onCheckboxChange={handleSelectAdminFile}
                isChecked={!!selectedAdminFiles[file.id!]}
              ></FileListItem>
            ))}
        </div>
      )
  }

  const scannerFolderOptions: MenuOption[] = [
    {
      label: 'Chuyển duyệt scan',
      icon: <FolderSearch size={16} color="#7D7D80"></FolderSearch>,
      onClick: () => {
        handleCloneFolder(FileStatus.PENDING_VERIFICATION_SCAN)
      }
    },
    {
      label: 'Chuyển duyệt nhập liệu',
      icon: <FolderPen size={16} color="#7D7D80" />,
      onClick: () => {
        handleCloneFolder(FileStatus.INPUT_DATA)
      }
    }
  ]

  const renderScannerContent = (
    <div className="h-full flex flex-col overflow-y-hidden">
      <div className="flex items-center justify-between p-3 h-[66px]">
        <div className="font-semibold">Cấu trúc thư mực tạm thời</div>
        <div className="flex items-center gap-x-3">
          {scannerFiles && scannerFiles.length > 0 && (
            <Button onClick={handleSelectAllScannerFiles} outlined>
              <div>Chọn tất cả trong trang</div>
            </Button>
          )}
          {cloneErrors && Object.keys(cloneErrors).length > 0 && (
            <Button
              className="!border-red-500 !text-red-500"
              onClick={() => setCloneResultModal(true)}
              outlined
            >
              <div>Lỗi chuyển</div>
            </Button>
          )}
          {Object.keys(selectedScannerFiles).length > 0 && (
            <>
              <Button
                className="!border-blue-50 !text-blue-50"
                onClick={() =>
                  handleCloneFiles(FileStatus.PENDING_VERIFICATION_SCAN)
                }
                outlined
              >
                <div className="flex items-center gap-x-2">
                  <div>Chuyển sang</div>
                  <ArrowRight size={16} />
                </div>
              </Button>
              <Button
                className="!border-blue-50 !text-blue-50"
                onClick={() => handleCloneFiles(FileStatus.INPUT_DATA)}
                outlined
              >
                <div className="flex items-center gap-x-2">
                  <div>Chuyển Nhập liệu</div>
                  <ArrowRight size={16} />
                </div>
              </Button>
            </>
          )}
        </div>
      </div>
      <Divider />
      <div className="grid grid-cols-5 divide-x grow h-[calc(100%-66px)]">
        <div className="col-span-2 flex flex-col h-full overflow-y-auto">
          <div className="p-3">
            <div className="text-xs font-semibold mb-2">Người tải lên</div>
            {userAutocomplete}
          </div>
          <Divider />
          <div className="h-10 flex items-center justify-between divide-x">
            <div className="flex items-center gap-2 p-3">
              <img src="/images/tree.png" alt="" className="w-4 h-4" />
              <div className="text-sm font-medium">Sơ đồ cây</div>
            </div>
            <div className="flex divide-x h-full">
              <div
                className={classNames(
                  isScannerGrid && 'bg-blue-5 !text-blue-50',
                  'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4 cursor-pointer'
                )}
                onClick={() => handleSwitchLayout(true, false)}
              >
                <LayoutGridIcon size={16} />
              </div>
              <div
                className={classNames(
                  !isScannerGrid && 'bg-blue-5 !text-blue-50',
                  'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4'
                )}
                onClick={() => handleSwitchLayout(false, false)}
              >
                <LayoutListIcon size={16} />
              </div>
            </div>
          </div>
          <Divider />
          <div className="grow overflow-y-auto">
            <FileTree
              folder={scannerTree}
              onItemClick={handleScannerFolderClick}
              loadingNodes={scannerLoadingNodes}
              onMenuClick={setCurrentScannerFolder}
              currentFolder={currentScannerFolder}
              isTempPath
              actions={scannerFolderOptions}
              openNodes={scannerOpenNodes}
              onOpenNodesChange={scannerSetOpenNode}
            />
          </div>
        </div>
        <div className="col-span-3 flex flex-col overflow-y-hidden">
          <div className="h-[40px] flex items-center px-4">
            <Breadcrumb crumbs={scannerBreadcrumbs}></Breadcrumb>
          </div>
          <Divider />
          <div className="p-3 grow h-[calc(100%-41px)] overflow-y-auto">
            {renderScannerFiles()}
          </div>
          <div className="my-4">
            <Paginator
              currentPage={scannerFilePage}
              totalPages={scannerTotalFilePage}
              onPageChange={scannerSetFilePage}
              showPreviousNext
            />
          </div>
          <Divider />
          {Object.keys(selectedScannerFiles).length > 0 && (
            <div className="flex justify-between items-center p-3">
              <div className="text-xs font-medium">
                Đã chọn {Object.keys(selectedScannerFiles).length}
              </div>
              <div
                className="text-xs text-gray-70 cursor-pointer"
                onClick={handleDeselectAllScannerFiles}
              >
                Bỏ chọn tất cả
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const adminFilesActions: MenuOption[] = [
    {
      label: 'Di chuyển',
      onClick: () => handleAdminActionsByType(FilesActions.MOVE_FILE),
      icon: <LucideFolderInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Sao chép',
      onClick: () => handleAdminActionsByType(FilesActions.COPY_FILE),
      icon: <FoldersIcon size={16} color="#7D7D80" />
    },
    {
      label: 'Tải xuống',
      onClick: () => handleAdminActionsByType(FilesActions.DOWNLOAD),
      icon: <Download size={16} color="#7D7D80" />
    },
    {
      label: 'Xoá',
      onClick: () => handleAdminActionsByType(FilesActions.DELETE),
      icon: <Trash2 size={16} color="#7D7D80" />,
      divider: true
    }
  ]

  const renderAdminContent = (
    <div className="h-full flex flex-col overflow-y-hidden">
      <div className="flex items-center justify-between p-3 h-[66px]">
        <div className="font-semibold">Cấu trúc thư mục hệ thống</div>
        <div className="flex items-center gap-x-3">
          {adminFiles && adminFiles.length > 0 && (
            <Button onClick={handleSelectAllAdminFiles} outlined>
              <div>Chọn tất cả trong trang</div>
            </Button>
          )}
          {Object.keys(selectedAdminFiles).length > 0 && (
            <Dropdown data={adminFilesActions}>
              <Button outlined>
                <div className="flex items-center gap-x-1">
                  <MoreVertical size={16} color="#7D7D80" />
                  <div>Thao tác khác</div>
                </div>
              </Button>
            </Dropdown>
          )}
        </div>
      </div>
      <Divider />
      <div className="grid grid-cols-5 divide-x grow h-[calc(100%-66px)]">
        <div className="col-span-2 flex flex-col h-full overflow-y-auto">
          <div className="h-10 flex items-center justify-between divide-x">
            <div className="flex items-center gap-2 p-3">
              <img src="/images/tree.png" alt="" className="w-4 h-4" />
              <div className="text-sm font-medium">Sơ đồ cây</div>
            </div>
            <div className="flex divide-x h-full">
              <div
                className={classNames(
                  isAdminGrid && 'bg-blue-5 !text-blue-50',
                  'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4 cursor-pointer'
                )}
                onClick={() => handleSwitchLayout(true, true)}
              >
                <LayoutGridIcon size={16} />
              </div>
              <div
                className={classNames(
                  !isAdminGrid && 'bg-blue-5 !text-blue-50',
                  'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4'
                )}
                onClick={() => handleSwitchLayout(false, true)}
              >
                <LayoutListIcon size={16} />
              </div>
            </div>
          </div>
          <Divider />
          <div className="grow overflow-y-auto">
            <FileTree
              folder={adminTree}
              currentFolder={currentAdminFolder}
              loadingNodes={adminLoadingNodes}
              onMenuClick={setCurrentAdminFolder}
              onItemClick={handleAdminFolderClick}
              actions={adminFolderOptions}
              openNodes={adminOpenNodes}
              onOpenNodesChange={adminSetOpenNode}
              isAdmin
            />
          </div>
        </div>
        <div className="col-span-3 flex flex-col overflow-y-hidden">
          <div className="h-[40px] flex items-center px-4">
            <Breadcrumb crumbs={adminBreadcrumbs}></Breadcrumb>
          </div>
          <Divider />
          <div className="p-3 grow h-[calc(100%-41px)] overflow-y-auto">
            {renderAdminFiles()}
          </div>
          <div className="my-4">
            <Paginator
              currentPage={adminFilePage}
              totalPages={adminTotalFilePage}
              onPageChange={adminSetFilePage}
              showPreviousNext
            />
          </div>
          <Divider />
          {Object.keys(selectedAdminFiles).length > 0 && (
            <div className="flex justify-between items-center p-3">
              <div className="text-xs font-medium">
                Đã chọn {Object.keys(selectedAdminFiles).length}
              </div>
              <div
                className="text-xs text-gray-70 cursor-pointer"
                onClick={handleDeselectAllAdminFiles}
              >
                Bỏ chọn tất cả
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const pageActions = (
    <div className="flex items-center gap-x-3">
      <Button
        className="!border-blue-50 !text-blue-50"
        onClick={handleBackClick}
        outlined
      >
        Thoát
      </Button>
    </div>
  )

  return (
    <AuthenticatedGuard>
      <RoleGuard roleCode={ROLE_CODE.SCAN_FILES}>
        <ProjectProvider>
          <Drawer
            drawerOpen={drawer}
            toggleDrawer={() => setDrawer(false)}
            drawerContent={<UploadFileDrawer></UploadFileDrawer>}
            isPersist
          >
            <PageContent
              customClassName="!h-[calc(100vh-50px-88px-1px)]"
              title={'Hiệu chỉnh tài liệu Upload'}
              actions={pageActions}
            >
              <div className="grid grid-cols-2 divide-x h-full">
                {renderScannerContent}
                {renderAdminContent}
              </div>
            </PageContent>
          </Drawer>
          <FilesActionResultModal
            show={adminDialogState.filesActionResult}
            successUnits={adminSuccessFiles}
            fileErrors={adminFileActionErrors}
            onClose={clearAdminModals}
          />
          <AdjustFolderResultModal
            show={cloneResultModal}
            clonedFiles={clonedFiles}
            cloneErrors={cloneErrors}
            onClose={() => setCloneResultModal(false)}
          />
          <CreateFileDialog
            show={adminDialogState.createFile}
            loading={adminLoading}
            onClick={handleCreateAdminFolder}
            onClose={clearAdminModals}
          />
          <CreateFileDialog
            show={adminDialogState.editFile}
            loading={adminLoading}
            onClick={handleChangeAdminName}
            onClose={clearAdminModals}
            currentName={currentAdminFileOrFolderName}
            isFolder={isOperatingAdminFolder}
          />
          <MoveFileDialog
            show={adminDialogState.moveFile}
            loading={adminLoading}
            onClick={handleMoveOrCopyAdmin}
            onClose={clearAdminModals}
            isCopy={isAdminCopy}
            isFolder={isOperatingAdminFolder}
            module={SYSTEM_MODULES.ADMIN_ADJUST}
            role={DEFAULT_SYSTEM_ROLES.ADMIN}
          />
          <PDFViewerDialog
            file={showFile}
            show={showFileModal}
            onClose={() => setShowFileModal(false)}
          />
        </ProjectProvider>
      </RoleGuard>
    </AuthenticatedGuard>
  )
}

export default AdjustFolderTree
