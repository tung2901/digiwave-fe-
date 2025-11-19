'use client'
import React, { useCallback, useEffect, useLayoutEffect, useMemo } from 'react'
import MenuLayout from '@/components/layout/MenuLayout'
import { Drawer } from '@/components/common/Drawer'
import { useScanStore } from '@/store/scan/scanStore'
import { UploadFileDrawer } from '@/components/scan/UploadFileDrawer'
import { PageContent } from '@/components/layout/PageContent'
import { AuthenticatedGuard } from '@/components/hoc/AuthenticatedGuard'
import { RoleGuard } from '@/components/hoc/RoleGuard'
import { ROLE_CODE } from '@/types/applicationRole'
import { useScanTable } from '@/hooks/scan/scan-file/useScanTable'
import {
  FilesActions,
  useScanActions
} from '@/hooks/scan/scan-file/useScanActions'
import { FileGridItem } from '@/components/scan/FileGridItem'
import { MenuItem } from '@/components/common/Dropdown'
import {
  Copy,
  Download,
  FolderInputIcon,
  FolderPlus,
  LayoutGridIcon,
  LayoutListIcon,
  LucideRefreshCw,
  Plus,
  Trash2,
  UserCircle2Icon
} from 'lucide-react'
import { LottieAnim } from '@/components/common/LottieAnim'
import { NoData } from '@/components/common/NoData'
import classNames from 'classnames'
import { Divider } from '@/components/common/Divider'
import { FileTree } from '@/components/common/FileTree'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { CreateFileDialog } from '@/components/scan/CreateFileDialog'
import { MoveFileDialog } from '@/components/scan/MoveFileDialog'
import { PDFViewerDialog } from '@/components/common/PDFViewerDialog'
import { Button } from '@/components/common/Button'
import { ProjectProvider } from '@/components/hoc/ProjectProvider'
import { UserAvatar } from '@/components/common/UserAvatar'
import { get } from 'lodash'
import { useRouter } from '@/hooks/custom/useRouter'
import { APP_URL } from '@/const/appUrl'
import { useProject } from '@/hooks/project/useProject'
import { FilesActionResultModal } from '@/components/scan/FilesActionResultModal'
import { AssignFolderFormFile } from '@/components/scan/AssignFolderFormFile'
import { UserProvider } from '@/components/hoc/UserProvider'
import { FileListItem } from '@/components/scan/FileListItem'
import { AssignUserModal } from '@/components/scan/assign/AssignUserModal'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible'
import { User } from '@/types/user'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { ModalDownloadItemLoading } from '@/components/common/download-item/ModalDownloadItemLoading'
import Paginator from '@/components/common/Paginator'
import { DEFAULT_FILE_PER_PAGE, DEFAULT_FILE_PER_PAGE_LIST } from '@/const/file'
import { UploadResultModal } from '@/components/scan/UploadResultModal'

const ScanFile = () => {
  const [drawer, setDrawer, uploadErrors, uploadSuccesses] = useScanStore(
    (state) => [
      state.drawer,
      state.setDrawer,
      state.uploadErrors,
      state.uploadSuccesses
    ]
  )

  const { columns } = useScanTable()
  const { handleFetchStoreUnit } = useProject()

  const {
    //from scan file hook
    currentPathBreadcrumbs,
    isGrid,
    isAdmin,
    setIsGrid,
    checkerNum,
    //from useFolderTree hook
    openNodes,
    setOpenNode,
    loadingNodes,
    loadingFiles,
    tree,
    currentFolder,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    setFilePage,
    setFilePerPage,
    //other
    showUploadResult,
    setShowUploadResult,
    folderOptions,
    fileOptions,
    loading,
    dialogState,
    showFile,
    openAssignRoleModal,
    openAssignUploaderModal,
    handleCreateFolder,
    handleEditFolder,
    handleMoveFolder,
    handleRefresh,
    handleDoubleClick,
    handleReUploadFile,
    clearAllModals,
    currentFileOrFolderName,
    isCopyFolder,
    isOperatingFolder,
    selectedFiles,
    handleSelectAllFiles,
    handleDeselectAllFiles,
    handleSelectFile,
    handleFolderClick,
    handleOnMenuClick,
    handleOnFileMenuClick,
    handleActionsByType,
    handleAssignFormFile,
    handleOnRowDoubleClick,
    fileActionErrors,
    setSelectedRow,
    handleOnCloseDownloadFile,
    successFiles
  } = useScanActions()

  const router = useRouter()
  const handleUpdateFolderTree = () => {
    router.push(APP_URL.ADJUST_FOLDER_TREE)
  }

  const handleSwitchLayout = (isGrid: boolean) => {
    setIsGrid(isGrid)
    if (isGrid) {
      setFilePerPage(DEFAULT_FILE_PER_PAGE)
    } else {
      setFilePerPage(DEFAULT_FILE_PER_PAGE_LIST)
    }
  }

  const buildGridContent = useMemo(() => {
    const folderOptionsMapped = folderOptions.filter(
      (option) => isAdmin && option.label !== 'Tải xuống'
    )
    return (
      <div className="h-full flex flex-col ">
        <div className="gap-4 flex flex-wrap grow content-start">
          {files &&
            files.map((file, index) => (
              <FileGridItem
                file={file}
                key={index}
                actions={file.isFolder ? folderOptionsMapped : fileOptions}
                onDoubleClick={handleDoubleClick}
                showCheckbox={!file.isFolder}
                onCheckboxChange={handleSelectFile}
                isChecked={!!selectedFiles[file.id!]}
                onMenuClick={handleOnFileMenuClick}
              ></FileGridItem>
            ))}
        </div>
        <div className="my-4">
          <Paginator
            currentPage={filePage}
            totalPages={totalFilePage}
            onPageChange={setFilePage}
            showPreviousNext
          />
        </div>
      </div>
    )
  }, [fileOptions, files, folderOptions, handleDoubleClick])

  const buildTableContent = useMemo(() => {
    const folderOptionsMapped = folderOptions.filter(
      (option) => !isAdmin && option.label !== 'Tải xuống'
    )
    return (
      <>
        <div className="flex flex-col gap-y-4">
          {files &&
            files.map((file, index) => (
              <FileListItem
                key={index}
                file={file}
                actions={file.isFolder ? folderOptionsMapped : fileOptions}
                onDoubleClick={handleDoubleClick}
                showCheckbox={!file.isFolder}
                onCheckboxChange={handleSelectFile}
                isChecked={!!selectedFiles[file.id!]}
                onMenuClick={handleOnFileMenuClick}
              ></FileListItem>
            ))}
        </div>
        <div className="my-4">
          <Paginator
            currentPage={filePage}
            totalPages={totalFilePage}
            onPageChange={setFilePage}
            showPreviousNext
          />
        </div>
      </>
    )
  }, [columns, files])

  const buildActionMenu = (
    <div className="flex items-stretch">
      <MenuItem
        className="py-3"
        icon={<LucideRefreshCw size={16} color="#7D7D80" />}
        label="Làm mới"
        onClick={handleRefresh}
      ></MenuItem>
      <div className="p-3 cursor-pointer" onClick={handleSelectAllFiles}>
        Chọn tất cả trong trang
      </div>
      {Object.keys(selectedFiles).length > 0 && (
        <div className="flex items-center">
          <div
            className="p-3 cursor-pointer flex gap-x-1.5 items-center"
            onClick={() => handleActionsByType(FilesActions.DOWNLOAD)}
          >
            <Download size={16} color="#7D7D80" />
            <div>Tải xuống</div>
          </div>
          <div
            className="p-3 cursor-pointer flex gap-x-1.5 items-center"
            onClick={() => handleActionsByType(FilesActions.MOVE_FILE)}
          >
            <FolderInputIcon size={16} color="#7D7D80" />
            <div>Di chuyển</div>
          </div>
          <div
            className="p-3 cursor-pointer flex gap-x-1.5 items-center"
            onClick={() => handleActionsByType(FilesActions.COPY_FILE)}
          >
            <Copy size={16} color="#7D7D80" />
            <div>Sao chép</div>
          </div>
          <div
            className="p-3 cursor-pointer flex gap-x-1.5 items-center"
            onClick={() => handleActionsByType(FilesActions.DELETE)}
          >
            <Trash2 size={16} color="#7D7D80" />
            <div>Xoá</div>
          </div>
        </div>
      )}
    </div>
  )

  const buildContent = () => {
    if (loading || loadingFiles) {
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    } else if (!currentFolder?.isActionsAllowed) {
      return (
        <div>
          <NoData title="Không có quyền sửa đổi hoặc thao tác"></NoData>
        </div>
      )
    } else if (!files || files.length === 0) {
      return (
        <div>
          <NoData title="Thư mục trống"></NoData>
        </div>
      )
    } else {
      return isGrid ? buildGridContent : buildTableContent
    }
  }

  const actions = isAdmin && (
    <div className="flex items-center gap-x-3">
      {uploadErrors && Object.keys(uploadErrors || {}).length > 0 && (
        <Button
          onClick={() => setShowUploadResult(true)}
          className="!text-red-500 border-red-500"
          outlined
        >
          Xem lỗi tải lên
        </Button>
      )}
      <Button loading={loading} onClick={openAssignRoleModal} outlined>
        Phân công nhân sự
      </Button>
      <Button
        loading={loading}
        onClick={handleUpdateFolderTree}
        backgroundColor="#5A69CC"
        textColor="white"
      >
        Hiệu chỉnh tài liệu upload
      </Button>
    </div>
  )

  const buildUserRoleContent = (role: string) => {
    if (loading) {
      return (
        <div className="w-full pt-10 flex flex-col justify-center items-center">
          <LottieAnim width={256} height={256} />
          <div className="text-xl -mt-10">Đang tải dữ liệu</div>
        </div>
      )
    }
    let users = []
    let checkers = {} as { [key: number]: number[] }
    switch (role) {
      default:
      case DEFAULT_SYSTEM_ROLES.SCAN:
        users = get(currentFolder, 'scanners', [])
        break
      case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
        users = get(currentFolder, 'scanCheckers', [])
        checkers = get(currentFolder, 'scanCheckerInfo', {})
        break
      case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
        users = get(currentFolder, 'inputters', [])
        break
      case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
        users = get(currentFolder, 'inputCheckers', [])
        checkers = get(currentFolder, 'inputCheckerInfo', {})
        break
    }

    if (!currentFolder || (users.length === 0 && !loading))
      return (
        <div className="text-gray-70 text-sm flex items-center py-1">
          Chưa có nhân sự
        </div>
      )

    if (
      role === DEFAULT_SYSTEM_ROLES.SCAN ||
      role === DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION
    )
      return users.map((user) => (
        <div className="flex items-center gap-x-3 py-1.5" key={user.id}>
          <UserAvatar url={get(user, 'avatar.url')} size={24} />
          <div className="text-sm">{user.username}</div>
        </div>
      ))

    if (!checkers || Object.keys(checkers).length === 0)
      return (
        <div className="text-gray-70 text-sm flex items-center py-1">
          Chưa có nhân sự
        </div>
      )

    const mappedCheckers = Object.keys(checkers).reduce((acc, key) => {
      const index = Number(key) // Convert key to number
      const ids = checkers[index]
      const existingUsers = users.filter((user) => ids.includes(user.id))
      if (existingUsers && existingUsers.length > 0) {
        acc[index] = existingUsers
      }
      return acc
    }, {} as { [key: number]: User[] })

    return Array.from({ length: checkerNum(role) }, (_, index) => (
      <div key={index}>
        <div className="font-medium text-sm mt-1">
          Kiểm duyệt lần {index + 1}
        </div>
        {get(mappedCheckers, index + 1, []).map((checker) => (
          <div className="flex items-center gap-x-3 py-1.5" key={checker.id}>
            <UserAvatar url={get(checker, 'avatar.url')} size={24} />
            <div className="text-sm">{checker.username}</div>
          </div>
        ))}
      </div>
    ))
  }

  const userRoleContent = (title: string, role: string) => {
    return (
      <div className="w-[300px]">
        <Collapsible className="border-b border-b-gray-20">
          <CollapsibleTrigger>
            <div className="flex items-center gap-x-2 p-3">
              <UserCircle2Icon size={20} color="#7D7D80" />
              <div className="text-sm">{title}</div>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Divider></Divider>
            <div className="px-3 py-1">{buildUserRoleContent(role)}</div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    )
  }

  const folderUserRoles = (
    <div className="h-full self-stretch">
      {userRoleContent('Người upload', DEFAULT_SYSTEM_ROLES.SCAN)}
      {userRoleContent('Kiểm duyệt scan', DEFAULT_SYSTEM_ROLES.SCAN_CHECK)}
      {userRoleContent(
        'Nhập liệu đặc biệt',
        DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION
      )}
      {userRoleContent(
        'Kiểm duyệt nhập liệu đặc biệt',
        DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK
      )}
    </div>
  )

  return (
    <AuthenticatedGuard>
      <UserProvider>
        <RoleGuard roleCode={ROLE_CODE.SCAN_FILES}>
          <ProjectProvider>
            <MenuLayout>
              <Drawer
                drawerOpen={drawer}
                toggleDrawer={() => setDrawer(false)}
                drawerContent={<UploadFileDrawer></UploadFileDrawer>}
                isPersist
              >
                <PageContent title={'Upload tài liệu'} actions={actions}>
                  <div className="flex flex-col h-full">
                    <div className="flex border-b text-sm justify-between pr-6">
                      {buildActionMenu}
                      <div className="flex">
                        <div
                          className={classNames(
                            isGrid && 'bg-blue-5 !text-blue-50',
                            'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4 cursor-pointer'
                          )}
                          onClick={() => handleSwitchLayout(true)}
                        >
                          <LayoutGridIcon size={16} />
                        </div>
                        <div
                          className={classNames(
                            !isGrid && 'bg-blue-5 !text-blue-50',
                            'flex items-center justify-center hover:bg-blue-5 hover:text-blue-50 text-gray-60 px-4'
                          )}
                          onClick={() => handleSwitchLayout(false)}
                        >
                          <LayoutListIcon size={16} />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 grow h-[calc(100%-45px)]">
                      <div className="flex flex-col h-full overflow-y-scroll">
                        <div className="p-3 h-[40px] flex items-center gap-2">
                          <img
                            src="/images/tree.png"
                            alt=""
                            className="w-4 h-4"
                          />
                          <div className="text-sm font-medium">Sơ đồ cây</div>
                        </div>
                        <Divider></Divider>
                        {loading ? (
                          <div className="w-full pt-10 flex flex-col justify-center items-center">
                            <LottieAnim width={128} height={128} />
                            <div className="text-md -mt-2">
                              Đang tải dữ liệu
                            </div>
                          </div>
                        ) : (
                          <FileTree
                            folder={tree}
                            actions={folderOptions}
                            onItemClick={handleFolderClick}
                            loadingNodes={loadingNodes}
                            onMenuClick={handleOnMenuClick}
                            currentFolder={currentFolder}
                            isAdmin={isAdmin}
                            openNodes={openNodes}
                            onOpenNodesChange={setOpenNode}
                          />
                        )}
                      </div>

                      <div className="col-start-2 col-end-5 border-l border-gray-20 h-full flex flex-col overflow-x-visible">
                        <div className="h-[40px] flex items-center px-4">
                          <Breadcrumb
                            crumbs={currentPathBreadcrumbs}
                          ></Breadcrumb>
                        </div>
                        <Divider></Divider>
                        <div className="w-full flex grow divide-x">
                          <div className="grow flex flex-col">
                            <div className="grow p-4">{buildContent()}</div>
                            <Divider />
                            {Object.keys(selectedFiles).length > 0 && (
                              <div className="flex justify-between items-center p-3">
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
                          {isAdmin && folderUserRoles}
                        </div>
                      </div>
                    </div>

                    <AssignFolderFormFile
                      show={dialogState.assignFormFile}
                      onClose={clearAllModals}
                      onConfirm={handleAssignFormFile}
                      currentFolder={currentFolder}
                    />

                    {/* <AssignFolderUploaderDialog
                      show={dialogState.assignUploader}
                      onClose={clearAllModals}
                    /> */}

                    <AssignUserModal
                      show={dialogState.assignRole}
                      onClose={clearAllModals}
                      onRefresh={handleRefresh}
                    />

                    <FilesActionResultModal
                      show={dialogState.filesActionResult}
                      successUnits={successFiles}
                      fileErrors={fileActionErrors}
                      onClose={clearAllModals}
                    />

                    <CreateFileDialog
                      show={dialogState.createFile}
                      loading={loading}
                      onClick={handleCreateFolder}
                      onClose={clearAllModals}
                    />
                    <CreateFileDialog
                      show={dialogState.editFile}
                      loading={loading}
                      onClick={handleEditFolder}
                      onClose={clearAllModals}
                      currentName={currentFileOrFolderName}
                      isFolder={isOperatingFolder}
                    />
                    <MoveFileDialog
                      show={dialogState.moveFile}
                      loading={loading}
                      onClick={handleMoveFolder}
                      onClose={clearAllModals}
                      isCopy={isCopyFolder}
                      isFolder={isOperatingFolder}
                      module={SYSTEM_MODULES.SCAN}
                    />
                    <PDFViewerDialog
                      file={showFile}
                      show={dialogState.showFile}
                      onClose={clearAllModals}
                      onReUpload={handleReUploadFile}
                    />
                    <UploadResultModal
                      errorFiles={uploadErrors}
                      successFiles={uploadSuccesses}
                      show={
                        showUploadResult &&
                        Object.keys(uploadErrors || {}).length > 0
                      }
                      onClose={() => setShowUploadResult(false)}
                    />

                    <ModalDownloadItemLoading
                      show={dialogState.downloadModal}
                      isLoading={loading}
                      onClose={handleOnCloseDownloadFile}
                    />
                  </div>
                </PageContent>
              </Drawer>
            </MenuLayout>
          </ProjectProvider>
        </RoleGuard>
      </UserProvider>
    </AuthenticatedGuard>
  )
}

export default ScanFile
