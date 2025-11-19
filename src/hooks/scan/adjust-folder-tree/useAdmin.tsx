import { MenuOption } from '@/components/common/Dropdown'
import { useProject } from '@/hooks/project/useProject'
import {
  changeStoreUnitName,
  copyFile,
  copyFolder,
  createStoreUnit,
  deleteStoreUnit,
  downloadFile,
  downloadFolder,
  moveFile,
  moveFolder,
  updateStoreUnit
} from '@/request/storeUnit'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { useLoadingStore } from '@/store/loadingStore'
import { useProjectStore } from '@/store/projectStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { StoreUnit } from '@/types/storeUnit'
import { getAllObjectsInPath, replaceFolderNodeById } from '@/util/path'
import { mapFolderChilren } from '@/util/store-unit'
import { capitalizeFirstLetter } from '@/util/string'
import { cloneDeep, get, set } from 'lodash'
import {
  Download,
  FileUp,
  FolderPlus,
  FoldersIcon,
  FolderUp,
  LucideFileEdit,
  LucideFolderInput,
  LucideRefreshCw,
  TextCursorInput,
  Trash2
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useScanUpload } from '../scan-file/useScanUpload'
import { getFileName } from '@/util/file'
import { FilesActions } from '../scan-file/useScanActions'
import { handleError } from '@/util/error'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'

export const useAdmin = () => {
  const {
    //loading
    loadingNodes,
    loadingFiles,
    openNodes,
    setOpenNode,
    //states
    tree,
    currentFolder,
    availablePaths,
    files,
    filePage,
    filePerPage,
    totalFilePage,
    //methods
    setCurrentFolder,
    setTree,
    setFiles,
    setFilePage,
    setFilePerPage,
    setLoadingNode,
    setLoadingNodes,
    fetchAndSetupTree,
    handleFetchPath,
    handleFetchPathChildren,
    handleFetchFile
  } = useFolderTree(SYSTEM_MODULES.ADMIN_ADJUST, DEFAULT_SYSTEM_ROLES.ADMIN)

  const [selectedAdminFiles, setSelectedAdminFiles] = useState<{
    [key: string]: boolean
  }>({})
  const [isCopy, setIsCopy] = useState(false)
  const [isOperatingFolder, setIsOperatingFolder] = useState(false)
  const [selectedAdminPath, setSelectedAdminPath] = useState<StoreUnit>()
  const [selectedAdminFile, setSelectedAdminFile] = useState<StoreUnit>()
  const [loading, setLoading] = useState(false)

  const { fetchStoreUnit } = useProject()
  const { onChooseFileUpload, onChooseFileReUpload } = useScanUpload()

  const [currentUser] = useUserStore((state) => [state.user])
  const [currentProject] = useProjectStore((state) => [state.currentProject])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const [dialogState, setDialogState] = useState({
    confirm: false,
    changeName: false,
    moveFile: false,
    createFile: false,
    editFile: false,
    copyFile: false,
    showFile: false,
    assignUploader: false,
    filesActionResult: false
  })

  const [fileActionErrors, setFileActionErrors] = useState<{
    [key: number]: {
      unit: StoreUnit
      error: any
    }
  }>({})
  const [successFiles, setSuccessFiles] = useState<StoreUnit[]>([])

  const [isOperatingFiles, setIsOperatingFiles] = useState(false)

  const showConfirmModal = useConfirmModalStore((state) => state.show)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const openCreateFolderModal = () => {
    setDialogState({ ...dialogState, createFile: true })
  }

  const openEditFolderModal = (isFolder = true) => {
    setDialogState({ ...dialogState, editFile: true })
    setIsOperatingFolder(isFolder)
  }

  const openMoveFolderModal = (isCopy = false, isFolder = true) => {
    setIsCopy(isCopy)
    setDialogState({ ...dialogState, moveFile: true })
    setIsOperatingFolder(isFolder)
  }

  const clearAllModals = () => {
    setDialogState({
      confirm: false,
      changeName: false,
      moveFile: false,
      copyFile: false,
      createFile: false,
      editFile: false,
      showFile: false,
      assignUploader: false,
      filesActionResult: false
    })
  }

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return
      setCurrentFolder(path)
      //   await fetchStoreUnit(path.id!)
      await handleFetchAdminFolder(path.id!)
    },
    [setCurrentFolder, currentFolder]
  )

  const adminBreadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return []
    const paths = getAllObjectsInPath(tree, currentFolder.id!)
    if (!paths || paths.length === 0) return []
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path)
    }))
  }, [currentFolder, handleBreadcrumbClick, tree])

  const fetchTreeByAdmin = async () => {
    const rootFolder = get(currentProject, 'rootFolder')

    const storeUnit = await fetchStoreUnit(rootFolder!.id!)
    const mappedRootFolder = mapFolderChilren(
      storeUnit!,
      [],
      currentUser!.id,
      true,
      DEFAULT_SYSTEM_ROLES.SCAN,
      true
    )
    set(mappedRootFolder, 'isChildrenFetched', true)
    setTree(mappedRootFolder)
    setCurrentFolder(mappedRootFolder)
    setFiles(mappedRootFolder.children.filter((child) => !child.isFolder))
  }

  const handleFetchAdminFolder = async (id: number, needSetFiles = true) => {
    try {
      setLoadingNode(id, true)
      const storeUnit = await fetchStoreUnit(id)
      const mappedFolder = mapFolderChilren(
        storeUnit,
        [],
        currentUser?.id!,
        true,
        DEFAULT_SYSTEM_ROLES.SCAN,
        true
      )
      set(mappedFolder, 'isChildrenFetched', true)
      updateAdminTreeBranch(mappedFolder)
      if (needSetFiles)
        setFiles(mappedFolder.children.filter((child) => !child.isFolder))
      return mappedFolder
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải dữ liệu!')
    } finally {
      setLoadingNode(id, false)
    }
  }

  const updateAdminTreeBranch = (branch: StoreUnit) => {
    if (!tree || !branch) return

    setTree((prev) => {
      const tempTree = cloneDeep(prev)
      const updatedTree = replaceFolderNodeById(tempTree!, branch.id!, branch)
      if (updatedTree) {
        return updatedTree
      }
      return prev
    })
  }

  const handleSelectAdminFile = (id: number, isSelected: boolean) => {
    if (isSelected) {
      setSelectedAdminFiles((state) => ({ ...state, [id]: true }))
    } else {
      setSelectedAdminFiles((state) => {
        const newState = { ...state }
        delete newState[id]
        return newState
      })
    }
  }

  const handleSelectAllAdminFiles = () => {
    const newSelectedAdminFiles = {}
    files.forEach((file) => {
      if (file.id) set(newSelectedAdminFiles, `${file.id}`, true)
    })
    setSelectedAdminFiles(newSelectedAdminFiles)
  }

  const handleDeselectAllAdminFiles = () => {
    setSelectedAdminFiles({})
  }

  const currentFileOrFolder = useMemo(() => {
    if (isOperatingFolder) return selectedAdminPath ?? currentFolder
    return selectedAdminFile
  }, [currentFolder, isOperatingFolder, selectedAdminFile, selectedAdminPath])

  const currentFileOrFolderName = useMemo(() => {
    if (currentFileOrFolder) {
      return getFileName(currentFileOrFolder.name)
    }
    return ''
  }, [currentFileOrFolder])

  const getCurrentPath = () => {
    const tempPath = selectedAdminPath ?? currentFolder
    if (!tempPath || !tempPath.isFolder) {
      showError('Lỗi', 'Xin vui lòng chọn thư mục trước')
      return
    }
    return tempPath
  }

  const getCurrentFile = () => {
    if (!selectedAdminFile) {
      showError('Lỗi', 'Xin vui lòng chọn file trước')
      return
    }
    return selectedAdminFile
  }

  const handleCreateFolder = async (name: string) => {
    setLoading(true)
    try {
      const path = getCurrentPath()
      if (!path) return

      const payload = {
        name,
        parentId: path.id,
        isVirtual: false,
        isFolder: true
      }

      await createStoreUnit(payload)
      await handleFetchAdminFolder(path.id!)
      setDialogState({ ...dialogState, createFile: false })
      showSuccess('Thành công', 'Tạo thư mục mới thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tạo thư mục mới!')
    } finally {
      setLoading(false)
    }
  }

  const handleChangeName = async (name: string) => {
    setLoading(true)
    try {
      let storeUnit
      if (isOperatingFolder) {
        storeUnit = getCurrentPath()
        if (!storeUnit) return
      } else {
        storeUnit = getCurrentFile()
        if (!storeUnit) return
      }
      await changeStoreUnitName(
        storeUnit!.id!,
        isOperatingFolder ? name : name + '.pdf'
      )
      if (isOperatingFolder) await handleFetchAdminFolder(storeUnit!.id!)
      else await handleFetchAdminFolder(storeUnit!.parent!.id!)
      setDialogState({ ...dialogState, editFile: false })
      showSuccess('Thành công', `Đổi tên thành công!`)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể cập nhật!')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDeleteFolder = (isFolder = true) => {
    showConfirmModal({
      title: `Xác nhận xoá ${isFolder ? 'thư mục' : 'file'}`,
      content: `Bạn có chắc chắn muốn xoá ${
        isFolder ? 'thư mục' : 'file'
      } này?`,
      confirmText: 'Xoá',
      beforeConfirm: () => handleDeleteFolder(isFolder)
    })
  }

  const handleDeleteFolder = async (isFolder = true) => {
    setLoading(true)
    try {
      if (isFolder) {
        const path = getCurrentPath()
        if (!path) return
        await deleteStoreUnit(path.id!, true)
        const parent = await handleFetchAdminFolder(path.parent!.id!)
        setCurrentFolder(parent ?? path.parent)
      } else {
        //TODO: Change to any file extension
        const file = getCurrentFile()
        if (!file) return
        await deleteStoreUnit(file.id!, false)
        const parent = await handleFetchAdminFolder(file.parent!.id!)
        setCurrentFolder(parent ?? file.parent)
      }
      showSuccess(
        'Thành công',
        `Xoá ${isFolder ? 'thư mục' : 'file'} thành công!`
      )
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi xoá!')
    } finally {
      setLoading(false)
    }
  }

  const handleMoveOrCopy = async (selectedStoreUnit: StoreUnit) => {
    const path = getCurrentPath()
    if (!path) return
    if (!selectedStoreUnit) {
      showError(
        'Lỗi',
        `Xin vui lòng chọn thư mục để ${isCopy ? 'sao chép' : 'di chuyển'}!`
      )
      return
    }
    await handleMoveOrCopyUnit(selectedStoreUnit.id!, isCopy)
  }

  const handleMoveOrCopyUnit = async (toParentId: number, isCopy: boolean) => {
    if (isOperatingFiles) {
      await handleMoveOrCopySelectedFiles(toParentId, isCopy)
      return
    }
    setLoading(true)
    try {
      let storeUnit
      if (isOperatingFolder) {
        storeUnit = getCurrentPath()
        if (!storeUnit) return
        if (
          toParentId === storeUnit.id ||
          toParentId === storeUnit.parent!.id
        ) {
          showError('Lỗi', 'Không thể di chuyển vào chính thư mục hiện tại!')
          return
        }
        isCopy
          ? await copyFolder(storeUnit.id!, toParentId)
          : await moveFolder(storeUnit.id!, toParentId)
      } else {
        storeUnit = getCurrentFile()
        if (!storeUnit) return
        if (toParentId === storeUnit.parent!.id) {
          showError('Lỗi', 'Không thể di chuyển vào chính thư mục hiện tại!')
          return
        }
        isCopy
          ? await copyFile(storeUnit.id!, toParentId)
          : await moveFile(storeUnit.id!, toParentId)
      }

      await handleFetchAdminFolder(storeUnit.parent!.id!)
      await handleFetchAdminFolder(toParentId)

      showSuccess(
        'Thành công',
        `${isCopy ? 'Sao chép' : 'Di chuyển'} thành công!`
      )
      setDialogState({ ...dialogState, moveFile: false })
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể chỉnh sửa!')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    try {
      setLoading(true)
      const path = getCurrentPath()
      if (path) await handleFetchAdminFolder(path.id!)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể làm mới!')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (isFolder = true) => {
    try {
      showLoading('Đang nén dữ liệu và tải xuống...')
      if (!isFolder) {
        const file = getCurrentFile()
        if (!file) return
        const res = await downloadFile(file.id!)
        handleDownloadFile(file.uniqueName, res, isFolder)
      } else {
        const path = getCurrentPath()
        if (!path) return
        const res = await downloadFolder(path.id!)
        handleDownloadFile(path.name, res, isFolder)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải xuống!')
    } finally {
      hideLoading()
    }
  }

  const handleDownloadFile = (name: string, blob: any, isFolder = true) => {
    const pdfUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = `${name}${isFolder ? '.zip' : ''}` // specify the filename
    link.click()
  }

  const handleEditFile = async (data: any) => {
    setLoading(true)
    try {
      const file = getCurrentFile()
      if (!file) return
      await updateStoreUnit(file.id!, data)
      await handleFetchAdminFolder(file.parent!.id!)
      showSuccess(
        'Thành công',
        `Cập nhật ${isOperatingFolder ? 'thư mục' : 'file'} thành công!`
      )
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể cập nhật!')
    } finally {
      setLoading(false)
    }
  }

  const handleAdminFolderClick = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true, true)
    setCurrentFolder(path)
    handleDeselectAllAdminFiles()
  }

  const handleReUploadFile = async (fileList: FileList | null) => {
    setLoading(true)
    try {
      const file = getCurrentFile()
      if (!file) return
      await onChooseFileReUpload(fileList, file.id!)
      // showSuccess('Thành công', 'Tải lại file thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải lại file!')
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (
    fileList: FileList | null,
    isFolderUpload: boolean
  ) => {
    if (!fileList || fileList.length === 0) {
      showError('Lỗi', 'Bạn chưa chọn file để tải lên!')
      return
    }
    const tempFolder = selectedAdminPath ?? currentFolder
    if (!tempFolder) {
      showError('Lỗi', 'Xin vui lòng chọn thư mục trước khi tải file lên!')
      return
    }
    await onChooseFileUpload(tempFolder, fileList, isFolderUpload)
    await handleFetchPath(tempFolder.id!, true)
  }

  const adminFolderOptions: MenuOption[] = [
    {
      label: 'Tạo thư mục',
      onClick: openCreateFolderModal,
      icon: <FolderPlus size={16} color="#7D7D80"></FolderPlus>
    },
    {
      label: 'Tải lên file',
      icon: <FileUp size={16} color="#7D7D80" />,
      isFileInput: true,
      isMultiple: true,
      onFileChange: (files) => handleUpload(files, false)
    },
    {
      label: 'Tải lên folder',
      icon: <FolderUp size={16} color="#7D7D80" />,
      isFileInput: true,
      isMultiple: true,
      inputType: 'folder',
      onFileChange: (files) => handleUpload(files, true)
    },
    {
      label: 'Đổi tên',
      onClick: openEditFolderModal,
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Di chuyển',
      onClick: () => openMoveFolderModal(false),
      icon: <LucideFolderInput size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Sao chép',
      onClick: () => openMoveFolderModal(true),
      icon: <FoldersIcon size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    // {
    //   label: 'Tải xuống',
    //   onClick: () => handleDownload(true),
    //   icon: <Download size={16} color="#7D7D80" />,
    //   needEditPermission: true
    // },
    {
      label: 'Làm mới',
      onClick: handleRefresh,
      icon: <LucideRefreshCw size={16} color="#7D7D80" />
    },
    {
      label: 'Xoá',
      onClick: handleConfirmDeleteFolder,
      icon: <Trash2 size={16} color="#7D7D80" />,
      divider: true,
      needEditPermission: true,
      checkRoot: true
    }
  ]

  const adminFileOptions: MenuOption[] = [
    {
      label: 'Đổi tên',
      onClick: () => openEditFolderModal(false),
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Di chuyển',
      onClick: () => openMoveFolderModal(false, false),
      icon: <LucideFolderInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Sao chép',
      onClick: () => openMoveFolderModal(true, false),
      icon: <FoldersIcon size={16} color="#7D7D80" />
    },
    {
      label: 'Tải xuống',
      onClick: () => handleDownload(false),
      icon: <Download size={16} color="#7D7D80" />
    },
    {
      label: 'Tải lại file',
      icon: <FileUp size={16} color="#7D7D80" />,
      isFileInput: true,
      isMultiple: true,
      onFileChange: (files) => handleReUploadFile(files),
      acceptType: '.pdf'
    },
    {
      label: selectedAdminFile?.isCover ? 'Huỷ đánh dấu bìa' : 'Đánh dấu bìa',
      onClick: () => handleEditFile({ isCover: !selectedAdminFile?.isCover }),
      icon: <LucideFileEdit size={16} color="#7D7D80" />
    },
    {
      label: selectedAdminFile?.isIndex
        ? 'Huỷ đánh dấu mục lục'
        : 'Đánh dấu mục lục',
      onClick: () => handleEditFile({ isIndex: !selectedAdminFile?.isIndex }),
      icon: <LucideFileEdit size={16} color="#7D7D80" />
    },
    {
      label: 'Xoá',
      onClick: () => handleConfirmDeleteFolder(false),
      icon: <Trash2 size={16} color="#7D7D80" />,
      divider: true
    }
  ]

  const openFilesActionResultModal = () => {
    setDialogState({ ...dialogState, filesActionResult: true })
  }

  const handleOnFileMenuClick = () => {
    setIsOperatingFiles(false)
  }

  const handleActionsByType = async (type: string) => {
    setIsOperatingFiles(true)
    setFileActionErrors({})
    setSuccessFiles([])

    const selectedIds = Object.keys(selectedAdminFiles)
    const selected = files.filter(
      (file) => selectedIds.includes(`${file.id}`) && !file.isFolder
    )
    if (!selected || selected.length === 0) {
      showError('Lỗi', 'Chưa chọn file nào để tải xuống!')
      return
    }

    switch (type) {
      case FilesActions.MOVE_FILE:
        openMoveFolderModal(false, false)
        break
      case FilesActions.COPY_FILE:
        openMoveFolderModal(true, false)
        break
      case FilesActions.DOWNLOAD:
        await handleDownloadSelectedFiles(selected)
        break
      case FilesActions.DELETE:
        showConfirmModal({
          title: `Xác nhận xoá các file đã chọn`,
          content: `Bạn có chắc chắn muốn xoá các tài liệu đã chọn?`,
          confirmText: 'Xoá',
          beforeConfirm: () => handleDeleteMultipleFiles(selected)
        })
        break
      default:
        showError('Lỗi', 'Không tìm thấy hành động!')
        break
    }
  }

  const handleMoveOrCopySelectedFiles = async (
    toParentId: number,
    isCopy: boolean
  ) => {
    const selectedIds = Object.keys(selectedAdminFiles)
    const selected = files.filter(
      (file) => selectedIds.includes(`${file.id}`) && !file.isFolder
    )
    if (!selected || selected.length === 0) {
      showError('Lỗi', 'Chưa chọn file nào!')
      return
    }

    showLoading('Đang thực hiện...')
    if (toParentId === currentFolder!.id) {
      showError('Lỗi', 'Không thể di chuyển vào chính thư mục hiện tại!')
      return
    }

    for (let i = 0; i < selected.length; i++) {
      const file = selected[i]
      try {
        isCopy
          ? await copyFile(file.id!, toParentId)
          : await moveFile(file.id!, toParentId)
        setSuccessFiles((prev) => [...prev, file])
      } catch (error) {
        console.error(error)
        const errorMessage = await handleError(error)
        setFileActionErrors((prev) => ({
          ...prev,
          [file.id!]: { unit: file, error: errorMessage }
        }))
      }
    }

    await handleFetchAdminFolder(currentFolder!.id!)
    await handleFetchAdminFolder(toParentId)

    setDialogState({ ...dialogState, moveFile: false })
    openFilesActionResultModal()
    hideLoading()
  }

  const handleDeleteMultipleFiles = async (selectedFiles: StoreUnit[]) => {
    showLoading('Đang xoá các file đã chọn...')

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i]
      try {
        await deleteStoreUnit(file.id!, false)
        setSuccessFiles((prev) => [...prev, file])
      } catch (error) {
        console.error(error)
        const errorMessage = await handleError(error)
        setFileActionErrors((prev) => ({
          ...prev,
          [file.id!]: { unit: file, error: errorMessage }
        }))
      }
    }

    await handleFetchAdminFolder(currentFolder!.id!)
    openFilesActionResultModal()
    hideLoading()
  }

  const handleDownloadSelectedFiles = async (selectedFiles: StoreUnit[]) => {
    showLoading('Đang nén dữ liệu và tải xuống...')

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i]
      try {
        const res = await downloadFile(file.id!)
        handleDownloadFile(file.uniqueName, res, false)
        setSuccessFiles((prev) => [...prev, file])
      } catch (error) {
        console.error(error)
        const errorMessage = await handleError(error)
        setFileActionErrors((prev) => ({
          ...prev,
          [file.id!]: { unit: file, error: errorMessage }
        }))
      }
    }

    openFilesActionResultModal()
    hideLoading()
  }

  useEffect(() => {
    if (currentProject && currentUser) {
      fetchTreeByAdmin()
    }
  }, [currentProject])

  return {
    setTree,
    setFiles,
    setAdminLoadingNodes: setLoadingNodes,
    setLoading,
    setCurrentAdminFolder: setCurrentFolder,
    adminSetFilePerPage: setFilePerPage,
    currentAdminFolder: currentFolder,
    adminBreadcrumbs,
    adminTree: tree,
    adminFiles: files,
    adminLoading: loading,
    adminLoadingNodes: loadingNodes,
    adminLoadingFiles: loadingFiles,
    adminOpenNodes: openNodes,
    adminSetOpenNode: setOpenNode,
    adminFilePage: filePage,
    adminTotalFilePage: totalFilePage,
    adminSetFilePage: setFilePage,
    handleAdminFolderClick,
    handleSelectAdminFile,
    handleSelectAllAdminFiles,
    handleDeselectAllAdminFiles,
    clearAllModals,
    selectedAdminFiles,
    adminFolderOptions,
    adminFileOptions,
    dialogState,
    handleCreateFolder,
    handleChangeName,
    handleMoveOrCopy,
    handleRefresh,
    handleDownload,
    handleEditFile,
    handleConfirmDeleteFolder,
    handleReUploadFile,
    handleFetchAdminFolder,
    selectedAdminPath,
    setSelectedAdminPath,
    isOperatingFolder,
    isCopy,
    currentFileOrFolderName,
    handleOnFileMenuClick,
    handleActionsByType,
    fileActionErrors,
    successFiles
  }
}
