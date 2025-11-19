import { APP_URL } from '@/const/appUrl'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useScanner } from './useScanner'
import { useAdmin } from './useAdmin'
import { StoreUnit } from '@/types/storeUnit'
import { useLoadingStore } from '@/store/loadingStore'
import { cloneFile, cloneFolder } from '@/request/storeUnit'
import { handleError } from '@/util/error'
import { get } from 'lodash'
import { FileStatus } from '@/types/file'
import { DEFAULT_FILE_PER_PAGE, DEFAULT_FILE_PER_PAGE_LIST } from '@/const/file'

export const useAdjustFolderTree = () => {
  const [userAutocompleteModal, setUserAutocompleteModal] = useState(false)
  const [showFile, setShowFile] = useState<StoreUnit>()
  const [showFileModal, setShowFileModal] = useState(false)

  const [cloneErrors, setCloneErrors] = useState<{
    [key: number]: {
      unit: StoreUnit
      error: any
    } //key is the id
  }>({})
  const [clonedFiles, setClonedFiles] = useState<StoreUnit[]>([])
  const [cloneResultModal, setCloneResultModal] = useState(false)
  const [isAdminGrid, setIsAdminGrid] = useState(true)
  const [isScannerGrid, setIsScannerGrid] = useState(true)

  const router = useRouter()

  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const {
    scanners,
    scannerBreadcrumbs,
    currentScanner,
    currentScannerFolder,
    scannerTree,
    scannerFiles,
    scannerLoading,
    scannerLoadingNodes,
    scannerLoadingFiles,
    scannerFilePage,
    scannerTotalFilePage,
    scannerOpenNodes,
    scannerSetOpenNode,
    scannerSetFilePage,
    setScannerTree,
    setScannerFiles,
    setScannerLoadingNodes,
    setScannerLoading,
    setScanners,
    setCurrentScannerFolder,
    scannerSetFilePerPage,
    scannerFolderPaths,
    changeScanner,
    handleFetchScannerFolder,
    handleScannerFolderClick,
    handleSelectScannerFile,
    handleDeselectAllScannerFiles,
    handleSelectAllScannerFiles,
    selectedScannerFiles
  } = useScanner()

  const {
    currentAdminFolder,
    adminBreadcrumbs,
    adminTree,
    adminFiles,
    adminLoading,
    adminLoadingNodes,
    adminLoadingFiles,
    adminFilePage,
    adminTotalFilePage,
    adminOpenNodes,
    adminSetOpenNode,
    adminSetFilePage,
    adminSetFilePerPage,
    selectedAdminFiles,
    setCurrentAdminFolder,
    handleAdminFolderClick,
    handleSelectAdminFile,
    handleDeselectAllAdminFiles,
    handleSelectAllAdminFiles,
    adminFileOptions,
    adminFolderOptions,
    dialogState: adminDialogState,
    clearAllModals: clearAdminModals,
    handleCreateFolder: handleCreateAdminFolder,
    handleChangeName: handleChangeAdminName,
    handleMoveOrCopy: handleMoveOrCopyAdmin,
    handleRefresh: handleRefreshAdmin,
    handleDownload: handleDownloadAdmin,
    handleEditFile: handleEditAdminFile,
    handleConfirmDeleteFolder: handleConfirmDeleteAdminFolder,
    handleReUploadFile: handleReUploadAdminFile,
    selectedAdminPath,
    setSelectedAdminPath,
    isOperatingFolder: isOperatingAdminFolder,
    currentFileOrFolderName: currentAdminFileOrFolderName,
    handleFetchAdminFolder,
    isCopy: isAdminCopy,
    handleOnFileMenuClick: handleAdminFileMenuClick,
    handleActionsByType: handleAdminActionsByType,
    fileActionErrors: adminFileActionErrors,
    successFiles: adminSuccessFiles
  } = useAdmin()

  const handleItemDoubleClick = async (unit: StoreUnit, isScanner = true) => {
    if (unit.isFolder) {
      if (isScanner) {
        setCurrentScannerFolder(unit)
        await handleFetchScannerFolder(unit.id!)
      }
    } else {
      setShowFile(unit)
      setShowFileModal(true)
    }
  }

  const handleCloneFiles = async (status: FileStatus) => {
    setClonedFiles([])
    setCloneErrors({})
    if (
      !selectedScannerFiles ||
      Object.keys(selectedScannerFiles).length === 0
    ) {
      showError('Lỗi', 'Chưa chọn file nào để chuyển sang thư mục gốc!')
      return
    }
    if (!currentAdminFolder) {
      showError('Lỗi', 'Chưa chọn thư mục gốc để chuyển file!')
      return
    }
    showLoading('Đang sao chép... Xin vui lòng không tắt cửa sổ trình duyệt!')
    const fileIds = Object.keys(selectedScannerFiles)
    const files = scannerFiles.filter((file) =>
      fileIds.includes(file.id!.toString())
    )

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      try {
        const clonedFile = await cloneFile(
          file.id!,
          currentAdminFolder.id!,
          status
        )
        setClonedFiles((prev) => [...prev, clonedFile])
      } catch (error) {
        console.error(error)
        const errorMessage = await handleError(error)
        setCloneErrors((prev) => ({
          ...prev,
          [file.id!]: { unit: file, error: errorMessage }
        }))
      }
    }
    await handleFetchAdminFolder(currentAdminFolder.id!)
    showSuccess(
      'Hoàn thành',
      'Hoàn thành chuyển file sang thư mục gốc! Xin vui lòng kiểm tra lại kết quả'
    )
    setCloneResultModal(true)
    hideLoading()
  }

  const handleCloneFolder = async (status: FileStatus) => {
    setClonedFiles([])
    setCloneErrors({})
    if (!currentScannerFolder) {
      showError('Lỗi', 'Chưa chọn folder nào để chuyển sang thư mục gốc!')
      return
    }
    if (!currentAdminFolder) {
      showError('Lỗi', 'Chưa chọn thư mục gốc để chuyển folder!')
      return
    }
    showLoading('Đang sao chép... Xin vui lòng không tắt cửa sổ trình duyệt!')
    const folderId = get(currentScannerFolder, 'id', 0)
    const toParentId = get(currentAdminFolder, 'id', 0)

    try {
      const result = await cloneFolder(folderId, toParentId, status)
      result.map((data: any) => {
        if (data.success) {
          setClonedFiles((prev) => [...prev, data.file])
        } else {
          const error = data.message
          const unit = data.file
          setCloneErrors((prev) => ({
            ...prev,
            [unit.id!]: { unit, error }
          }))
          return null
        }
      })
      await handleFetchAdminFolder(currentAdminFolder.id!)
      showSuccess(
        'Hoàn thành',
        'Hoàn thành chuyển folder sang thư mục gốc! Xin vui lòng kiểm tra lại kết quả'
      )
      setCloneResultModal(true)
    } catch (error) {
      showError('Lỗi', 'Không thể chuyển folder sang thư mục gốc!')
      console.error(error)
    } finally {
      hideLoading()
    }
  }

  const handleSwitchLayout = (isGrid: boolean, isAdmin = false) => {
    isAdmin ? setIsAdminGrid(isGrid) : setIsScannerGrid(isGrid)
    isAdmin
      ? adminSetFilePerPage(
          isGrid ? DEFAULT_FILE_PER_PAGE : DEFAULT_FILE_PER_PAGE_LIST
        )
      : scannerSetFilePerPage(
          isGrid ? DEFAULT_FILE_PER_PAGE : DEFAULT_FILE_PER_PAGE_LIST
        )
  }

  useEffect(() => {
    if (!currentProject) return
    if (!currentProject.rootFolder) {
      showError('Lỗi', 'Dự án không có thư mục gốc!')
      router.push(APP_URL.PROJECT)
    }
  }, [currentProject])

  return {
    userAutocompleteModal,
    setUserAutocompleteModal,
    setShowFileModal,
    //scanner
    changeScanner,
    scanners,
    scannerBreadcrumbs,
    currentScanner,
    currentScannerFolder,
    scannerTree,
    scannerFiles,
    scannerFilePage,
    scannerTotalFilePage,
    scannerSetFilePage,
    scannerLoadingFiles,
    scannerLoadingNodes,
    scannerLoading,
    scannerOpenNodes,
    scannerSetOpenNode,
    handleScannerFolderClick,
    handleSelectScannerFile,
    handleSelectAllScannerFiles,
    handleDeselectAllScannerFiles,
    handleItemDoubleClick,
    setCurrentScannerFolder,
    selectedScannerFiles,
    showFile,
    showFileModal,
    //admin
    adminBreadcrumbs,
    currentAdminFolder,
    adminTree,
    adminFiles,
    adminLoadingNodes,
    adminLoading,
    adminFilePage,
    adminTotalFilePage,
    adminSetFilePage,
    adminLoadingFiles,
    adminOpenNodes,
    adminSetOpenNode,
    selectedAdminFiles,
    setCurrentAdminFolder,
    handleAdminFolderClick,
    handleSelectAdminFile,
    handleDeselectAllAdminFiles,
    handleSelectAllAdminFiles,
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
    selectedAdminPath,
    setSelectedAdminPath,
    isOperatingAdminFolder,
    currentAdminFileOrFolderName,
    isAdminCopy,
    handleFetchAdminFolder,
    adminFileOptions,
    adminFolderOptions,
    handleAdminFileMenuClick,
    handleAdminActionsByType,
    adminFileActionErrors,
    adminSuccessFiles,
    //clone
    clonedFiles,
    cloneErrors,
    cloneResultModal,
    setCloneResultModal,
    handleCloneFiles,
    handleCloneFolder,
    //grid
    isAdminGrid,
    isScannerGrid,
    handleSwitchLayout
  }
}
