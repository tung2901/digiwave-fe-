import {
  CopyIcon,
  Download,
  FileUp,
  FolderArchive,
  FolderPlus,
  FoldersIcon,
  FolderUp,
  LucideFileEdit,
  LucideFolderInput,
  LucideRefreshCw,
  TextCursorInput,
  Trash2
} from 'lucide-react'
import { MenuOption } from '@/components/common/Dropdown'
import { useProject } from '@/hooks/project/useProject'
import { useScanStore } from '@/store/scan/scanStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useScanUpload } from './useScanUpload'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { useLoadingStore } from '@/store/loadingStore'
import { getFileName } from '@/util/file'
import {
  assignFormFile,
  changeStoreUnitName,
  copyFile,
  copyFolder,
  createStoreUnit,
  deleteStoreUnit,
  downloadFile,
  downloadFolder,
  moveFile,
  moveFolder,
  renameSequentialFiles,
  updateStoreUnit
} from '@/request/storeUnit'
import { StoreUnit } from '@/types/storeUnit'
import { get, set } from 'lodash'
import { handleError } from '@/util/error'
import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { DOWNLOAD_FILE_STATUS } from '@/const/file'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'
import { useProjectStore } from '@/store/projectStore'
import { getAllObjectsInPath } from '@/util/path'
import { capitalizeFirstLetter } from '@/util/string'
import { ProjectConfiguration } from '@/types/project'
import { DEFAULT_PROJECT_CONFIG } from '@/const/project'
import { useDownloadModalStore } from '@/store/downloadModalStore'

export const FilesActions = {
  MOVE_FILE: 'MOVE_FILE',
  COPY_FILE: 'COPY_FILE',
  DOWNLOAD: 'DOWNLOAD',
  DELETE: 'DELETE'
}

export const useScanActions = (
  onRefresh?: () => Promise<void>,
  disableAutoFetch = false
) => {
  const [dialogState, setDialogState] = useState({
    confirm: false,
    changeName: false,
    moveFile: false,
    createFile: false,
    editFile: false,
    copyFile: false,
    showFile: false,
    assignUploader: false,
    filesActionResult: false,
    assignFormFile: false,
    assignRole: false,
    downloadModal: false,
    exportReport: false
  })
  const [loading, setLoading] = useState(false)
  const [isCopy, setIsCopy] = useState(false)
  const [isOperatingFolder, setIsOperatingFolder] = useState(false)
  //TODO: Change to use seperated store
  const [showFile, setShowFile] = useState<StoreUnit>()

  const { onChooseFileUpload, onChooseFileReUpload } = useScanUpload()
  const { isAdmin } = useProject()

  const [selectedFiles, setSelectedFiles] = useState<{
    [key: number]: boolean
  }>({})
  const [selectedRow, setSelectedRow] = useState<{
    [key: number]: boolean
  }>({})
  const [fileActionErrors, setFileActionErrors] = useState<{
    [key: number]: {
      unit: StoreUnit
      error: any
    }
  }>({})
  const [successFiles, setSuccessFiles] = useState<StoreUnit[]>([])
  const [showUploadResult, setShowUploadResult] = useState(false)

  const [isOperatingFiles, setIsOperatingFiles] = useState(false)
  const [isGrid, setIsGrid] = useState(true)

  const [
    selectedPath,
    selectedFile,
    setSelectedPath,
    setUrlDownloadFile,
    setDownloadFileStatus,
    isDownloadingFolder,
    setDownloadingFolder
  ] = useScanStore((state) => [
    state.selectedPath,
    state.selectedFile,
    state.setSelectedPath,
    state.setUrlDownloadFile,
    state.setDownloadFileStatus,
    state.isDownloadingFolder,
    state.setDownloadingFolder
  ])
  const {
    //loading
    loadingNodes,
    loadingFiles,
    openNodes,
    setOpenNode,
    //states
    tree,
    currentFolder,
    files,
    filePage,
    setFilePage,
    setFilePerPage,
    filePerPage,
    totalFilePage,
    totalFiles,
    //methods
    setCurrentFolder,
    setFiles,
    setTotalFilePage,
    setTotalFiles,
    handleFetchPath,
    handleFetchPathChildren,
    handleFetchFile
  } = useFolderTree(
    SYSTEM_MODULES.SCAN,
    undefined,
    undefined,
    disableAutoFetch,
    true,
    disableAutoFetch
  )

  const [showDownload, showDownloadResult, setDownloadStoreUnit] =
    useDownloadModalStore((state) => [
      state.show,
      state.showResult,
      state.setStoreUnit
    ])

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])
  const showConfirmModal = useConfirmModalStore((state) => state.show)
  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])
  const currentProject = useProjectStore((state) => state.currentProject)

  const currentFileOrFolder = useMemo(() => {
    if (isOperatingFolder) return selectedPath ?? currentFolder
    return selectedFile
  }, [currentFolder, isOperatingFolder, selectedFile, selectedPath])

  const currentFileOrFolderName = useMemo(() => {
    if (currentFileOrFolder) {
      return getFileName(currentFileOrFolder.name)
    }
    return ''
  }, [currentFileOrFolder])

  const clearAllModals = () => {
    setDialogState({
      confirm: false,
      changeName: false,
      moveFile: false,
      copyFile: false,
      createFile: false,
      editFile: false,
      showFile: false,
      assignUploader: false, //TODO: Remove
      assignFormFile: false,
      filesActionResult: false,
      assignRole: false,
      downloadModal: false,
      exportReport: false
    })
  }

  const openAssignUploaderModal = () => {
    setDialogState({ ...dialogState, assignUploader: true })
  }

  const openFilesActionResultModal = () => {
    setDialogState({ ...dialogState, filesActionResult: true })
  }

  const openAssignFormFileModal = () => {
    setDialogState({ ...dialogState, assignFormFile: true })
  }

  const openAssignRoleModal = () => {
    setDialogState({ ...dialogState, assignRole: true })
  }

  const toggleDownloadItem = () => {
    // setDialogState({ ...dialogState, downloadModal: true })
    handleSaveFolderToServer()
  }

  const toggleCreateFolderModal = () => {
    setDialogState({ ...dialogState, createFile: true })
  }

  const toggleEditFolderModal = (isFolder = true) => {
    setDialogState({ ...dialogState, editFile: true })
    setIsOperatingFolder(isFolder)
  }

  const toggleMoveFolderModal = (
    isCopy = false,
    isFolder = true,
    isOperatingFiles = false
  ) => {
    setIsCopy(isCopy)
    setDialogState({ ...dialogState, moveFile: true })
    setIsOperatingFolder(isFolder)
    setIsOperatingFiles(isOperatingFiles)
  }

  const getCurrentPath = () => {
    const tempPath = selectedPath ?? currentFolder
    if (!tempPath || !tempPath.isFolder) {
      showError('Lỗi', 'Xin vui lòng chọn thư mục trước')
      return
    }
    return tempPath
  }

  const getCurrentFile = () => {
    if (!selectedFile) {
      showError('Lỗi', 'Xin vui lòng chọn file trước')
      return
    }
    return selectedFile
  }

  const handleCreateFolder = async (name: string) => {
    setLoading(true)
    try {
      const path = getCurrentPath()
      if (!path) return

      const payload = {
        name,
        parentId: path.id,
        isVirtual: !isAdmin,
        isFolder: true
      }

      await createStoreUnit(payload)
      await handleFetchPath(path.id!, true)
      setCurrentFolder(path)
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
      if (isOperatingFolder) await handleFetchPath(storeUnit!.id!, true)
      else
        await handleFetchPath(
          get(storeUnit, 'parent.id', currentFolder!.id!),
          true
        )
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
    showLoading('Đang xoá...')
    try {
      if (isFolder) {
        const path = getCurrentPath()
        if (!path) return
        await deleteStoreUnit(path.id!, true)
        const parent = await handleFetchPath(path.parent!.id!, true)
        setCurrentFolder(parent)
      } else {
        //TODO: Change to any file extension
        const file = getCurrentFile()
        if (!file) return
        await deleteStoreUnit(file.id!, false)
        const parent = await handleFetchPath(file.parent!.id!, true)
        setCurrentFolder(parent)
      }
      showSuccess(
        'Thành công',
        `Xoá ${isFolder ? 'thư mục' : 'file'} thành công!`
      )
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Có lỗi xảy ra khi xoá!')
    } finally {
      hideLoading()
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
    } else {
      setLoading(true)
      try {
        let storeUnit
        let parentId
        if (isOperatingFolder) {
          storeUnit = getCurrentPath()
          if (!storeUnit) return
          parentId = storeUnit.parent!.id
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

        if (storeUnit.isFolder && !isCopy) {
          if (parentId) {
            await handleFetchPath(parentId, true)
          }
          await handleFetchPath(toParentId, true)
        } else {
          await handleFetchPath(storeUnit.parent!.id!, true)
          await handleFetchPath(toParentId, true)
        }

        // if (parentId) await handleFetchPath(parentId, true)
        // await handleFetchPath(toParentId, true)
        // const parentFolder = await handleFetchPath(toParentId, true)
        // if (parentFolder) setCurrentFolder(parentFolder)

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
  }

  const handleRefresh = async () => {
    try {
      setLoading(true)
      const path = getCurrentPath()
      if (path) await handleFetchPath(path.id!, true)
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể làm mới!')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveFolderToServer = async () => {
    if (isDownloadingFolder) {
      showError(
        'Đang tải dữ liệu',
        'Đang xử lý yêu cầu tải về máy chủ, vui lòng đợi!'
      )
      return
    }
    let path
    try {
      // setDownloadFileStatus(DOWNLOAD_FILE_STATUS.LOADING)
      // setLoading(true)
      path = getCurrentPath()
      if (!path) return
      showSuccess('Tải về máy chủ', 'Bắt đầu tải dữ liệu về máy chủ...')
      showDownload({
        title: 'Tải xuống'
      })
      setDownloadStoreUnit(path.id!, {
        ...path,
        isDone: false
      })
      setDownloadingFolder(true)
      const res = await downloadFolder(path.id!)
      if (res) {
        showSuccess('Tải về máy chủ', 'Tải dữ liệu về máy chủ hoàn tất!')
        setDownloadStoreUnit(path.id!, { ...path, isDone: true })
        showDownloadResult({
          resultTitle: 'Lưu giữ liệu thành công!',
          resultContent: (
            <div className="text-xs text-center p-4">
              <div className="font-semibold">Đường dẫn:</div>
              <div className="font-normal mx-auto mt-2">
                {get(res, 'fileLocation', '---')}
              </div>
              <div className="font-normal mx-auto mt-2">
                Vui lòng kiểm tra dữ liệu trên máy chủ!
              </div>
            </div>
          )
        })
        // setUrlDownloadFile(get(res, 'fileLocation'))
        // setDownloadFileStatus(DOWNLOAD_FILE_STATUS.SUCCESS)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi tải về máy chủ', 'Đã có lỗi xảy ra khi tải về máy chủ!')
      if (!path) return
      const errorMsg = await handleError(error)
      setDownloadStoreUnit(path.id!, {
        ...path,
        isDone: true,
        error: errorMsg
      })
      showDownloadResult({
        resultTitle: 'Lưu dữ liệu thất bại!!',
        resultContent: (
          <div className="text-xs text-center p-4">
            <div className="font-normal mx-auto">
              Đã có lỗi xảy ra trong quá trình tải dữ liệu về máy chủ!
            </div>
            <div className="font-normal mx-auto text-red-500">
              Lỗi: {errorMsg}
            </div>
          </div>
        )
      })
      // setDownloadFileStatus(DOWNLOAD_FILE_STATUS.ERROR)
    } finally {
      setDownloadingFolder(false)
    }
  }

  const handleDownload = async (isFolder = true) => {
    try {
      showLoading(
        'Đang nén dữ liệu... Thời gian phụ thuộc vào lượng file, xin vui lòng không tắt cửa sổ'
      )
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
      await handleFetchFile(file.id!, file.parent!.id!)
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

  const handleDoubleClick = async (unit: StoreUnit) => {
    if (unit.isFolder) {
      setCurrentFolder(unit)
      await handleFetchPath(unit.id!, true)
    } else {
      setShowFile(unit)
      setDialogState({ ...dialogState, showFile: true })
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
    const tempFolder = selectedPath ?? currentFolder
    if (!tempFolder) {
      showError('Lỗi', 'Xin vui lòng chọn thư mục trước khi tải file lên!')
      return
    }
    await onChooseFileUpload(tempFolder, fileList, isFolderUpload)
    await handleFetchPath(tempFolder.id!, true)
    setShowUploadResult(true)
  }

  const handleReUploadFile = async (fileList: FileList | null) => {
    setLoading(true)
    try {
      const file = getCurrentFile()
      if (!file) return
      await onChooseFileReUpload(fileList, file.id!)
      await handleFetchFile(file.id!, file.parent.id!)
      showSuccess('Thành công', 'Tải lại file thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải lại file!')
    } finally {
      setLoading(false)
    }
  }
  const handleRenameSequentialFiles = async () => {
    setLoading(true)
    try {
      const folder = getCurrentPath()
      if (!folder) return
      await renameSequentialFiles(folder.id!)
      await handleFetchPath(folder.id!, true)
      showSuccess('Thành công', 'Tải lại file thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải lại file!')
    } finally {
      setLoading(false)
    }
  }

  const handleOnCloseDownloadFile = () => {
    setDialogState({ ...dialogState, downloadModal: false })
  }
  const folderOptions: MenuOption[] = [
    {
      label: 'Tạo thư mục',
      onClick: toggleCreateFolderModal,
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
      onClick: toggleEditFolderModal,
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Di chuyển',
      onClick: () => toggleMoveFolderModal(false),
      icon: <LucideFolderInput size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Sao chép',
      onClick: () => toggleMoveFolderModal(true),
      icon: <FoldersIcon size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Tải về Server',
      onClick: () => toggleDownloadItem(),
      icon: <Download size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Làm mới',
      onClick: handleRefresh,
      icon: <LucideRefreshCw size={16} color="#7D7D80" />
    },
    {
      label: 'Đổi tên tuần tự',
      onClick: handleRenameSequentialFiles,
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true,
      checkRoot: true
    },
    {
      label: 'Gắn biểu mẫu',
      onClick: openAssignFormFileModal,
      icon: <FolderArchive size={16} color="#7D7D80" />,
      needEditPermission: true,
      divider: true,
      checkRoot: true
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

  const adjustFileOptions: MenuOption[] = [
    {
      label: 'Đổi tên',
      onClick: () => toggleEditFolderModal(false),
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Tải xuống',
      onClick: () => handleDownload(false),
      icon: <Download size={16} color="#7D7D80" />
    },
    // {
    //   label: 'Tải lại file',
    //   icon: <FileUp size={16} color="#7D7D80" />,
    //   isFileInput: true,
    //   isMultiple: true,
    //   onFileChange: (files) => handleReUploadFile(files),
    //   acceptType: '.pdf'
    // },
    {
      label: 'Xoá',
      onClick: () => handleConfirmDeleteFolder(false),
      icon: <Trash2 size={16} color="#7D7D80" />,
      divider: true
    }
  ]

  const fileOptions: MenuOption[] = [
    {
      label: 'Đổi tên',
      onClick: () => toggleEditFolderModal(false),
      icon: <TextCursorInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Di chuyển',
      onClick: () => toggleMoveFolderModal(false, false),
      icon: <LucideFolderInput size={16} color="#7D7D80" />,
      needEditPermission: true
    },
    {
      label: 'Sao chép',
      onClick: () => toggleMoveFolderModal(true, false),
      icon: <FoldersIcon size={16} color="#7D7D80" />
    },
    {
      label: 'Tải xuống',
      onClick: () => handleDownload(false),
      icon: <Download size={16} color="#7D7D80" />
    },
    // {
    //   label: 'Tải lại file',
    //   icon: <FileUp size={16} color="#7D7D80" />,
    //   isFileInput: true,
    //   isMultiple: true,
    //   onFileChange: (files) => handleReUploadFile(files),
    //   acceptType: '.pdf'
    // },
    {
      label: selectedFile?.isCover ? 'Huỷ đánh dấu bìa' : 'Đánh dấu bìa',
      onClick: () => handleEditFile({ isCover: !selectedFile?.isCover }),
      icon: <LucideFileEdit size={16} color="#7D7D80" />
    },
    {
      label: selectedFile?.isIndex
        ? 'Huỷ đánh dấu mục lục'
        : 'Đánh dấu mục lục',
      onClick: () => handleEditFile({ isIndex: !selectedFile?.isIndex }),
      icon: <LucideFileEdit size={16} color="#7D7D80" />
    },
    {
      label: 'Xoá',
      onClick: () => handleConfirmDeleteFolder(false),
      icon: <Trash2 size={16} color="#7D7D80" />,
      divider: true
    }
  ]

  const handleSelectAllFiles = () => {
    const newSelectedFiles = {}
    files.forEach((file) => {
      if (file.id) set(newSelectedFiles, `${file.id}`, true)
    })
    setSelectedFiles(newSelectedFiles)
  }

  const handleDeselectAllFiles = () => {
    setSelectedFiles({})
  }

  const handleSelectFile = (id: number, isSelected: boolean) => {
    if (isSelected) {
      setSelectedFiles((state) => ({ ...state, [id]: true }))
    } else {
      setSelectedFiles((state) => {
        const newState = { ...state }
        delete newState[id]
        return newState
      })
    }
  }

  const handleFolderClick = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true)
    setCurrentFolder(path)
    setSelectedRow({})
    handleDeselectAllFiles()
  }

  const handleOnMenuClick = (path: StoreUnit) => {
    if (path.isFolder) {
      setSelectedPath(path)
    }
  }

  const handleOnRowDoubleClick = (row: any) => {
    if (!row || !row.original) return
    handleDoubleClick(row.original)
  }

  const handleOnFileMenuClick = () => {
    setIsOperatingFiles(false)
  }

  const handleActionsByType = async (type: string) => {
    setIsOperatingFiles(true)
    setFileActionErrors({})
    setSuccessFiles([])

    const selectedIds = Object.keys(selectedFiles)
    const selected = files.filter(
      (file) => selectedIds.includes(`${file.id}`) && !file.isFolder
    )
    if (!selected || selected.length === 0) {
      showError('Lỗi', 'Chưa chọn file nào!')
      return
    }

    switch (type) {
      case FilesActions.MOVE_FILE:
        toggleMoveFolderModal(false, false, true)
        break
      case FilesActions.COPY_FILE:
        toggleMoveFolderModal(true, false, true)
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
    const selectedIds = Object.keys(selectedFiles)
    const selected = files.filter(
      (file) => selectedIds.includes(`${file.id}`) && !file.isFolder
    )
    if (!selected || selected.length === 0) {
      showError('Lỗi', 'Chưa chọn file nào để tải xuống!')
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

    await handleFetchPath(currentFolder!.id!, true)
    await handleFetchPath(toParentId, false)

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

    await handleFetchPath(currentFolder!.id!, true)
    await onRefresh?.()
    openFilesActionResultModal()
    hideLoading()
  }

  const handleDownloadSelectedFiles = async (selectedFiles: StoreUnit[]) => {
    showLoading(
      'Đang nén dữ liệu... Thời gian phụ thuộc vào lượng file, xin vui lòng không tắt cửa sổ'
    )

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

  const handleAssignFormFile = async (formFileIds?: number[]) => {
    showLoading('Đang gắn biểu mẫu...')
    try {
      const path = getCurrentPath()
      if (!path) return
      if (!formFileIds) return
      // await updateStoreUnit(path.id!, { formFile: formFileId });
      await assignFormFile(path.id!, formFileIds)
      await handleFetchPath(path.id!, true)
      setDialogState({ ...dialogState, assignFormFile: false })
      showSuccess('Thành công', 'Gắn biểu mẫu cho thư mục thành công!')
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể gắn biểu mẫu!')
    } finally {
      hideLoading()
    }
  }

  const handleBreadcrumbClick = useCallback(
    async (path: StoreUnit) => {
      if (!currentFolder || currentFolder?.id === path.id) return
      setCurrentFolder(path)
      await handleFetchPath(path.id!)
    },
    [currentFolder, setCurrentFolder]
  )

  const currentPathBreadcrumbs = useMemo(() => {
    if (!currentFolder || !tree) return []
    const paths = getAllObjectsInPath(tree, currentFolder.id!)
    if (!paths || paths.length === 0) return []
    return paths.map((path) => ({
      title: capitalizeFirstLetter(path.name),
      onClick: async () => await handleBreadcrumbClick(path)
    }))
  }, [currentFolder, handleBreadcrumbClick, tree])

  const checkerNum = useCallback(
    (role: string) => {
      if (!currentProject) return 1
      const configs = get(currentProject, 'configurations', [])

      const roleConfig = configs.find(
        (item: ProjectConfiguration) =>
          (role === DEFAULT_SYSTEM_ROLES.SCAN_CHECK &&
            item.code ===
              DEFAULT_PROJECT_CONFIG.NUMBER_VERIFICATION_SCAN_FILE) ||
          (role === DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK &&
            item.code === DEFAULT_PROJECT_CONFIG.NUMBER_VERIFICATION_INPUT_DATA)
      )

      if (!roleConfig) return 1
      return parseInt(roleConfig.value)
    },
    [currentProject]
  )

  useEffect(() => {
    const selectedIndexs = Object.keys(selectedRow)

    const selected = files.filter(
      (file, index) =>
        selectedIndexs.includes(index.toString()) && !file.isFolder
    )
    if (selected.length === 0) {
      setSelectedFiles({})
      return
    }
    const newSelectedFiles = {}
    selected.forEach((file) => {
      if (file.id) set(newSelectedFiles, `${file.id}`, true)
    })

    setSelectedFiles(newSelectedFiles)
  }, [files, selectedRow])

  return {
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
    totalFiles,
    setFilePage,
    setFiles,
    setTotalFilePage,
    setTotalFiles,
    setCurrentFolder,
    //other
    isAdmin,
    folderOptions,
    fileOptions,
    setDialogState,
    dialogState,
    clearAllModals,
    openAssignUploaderModal,
    openAssignRoleModal,
    toggleCreateFolderModal,
    toggleEditFolderModal,
    handleCreateFolder,
    handleEditFolder: handleChangeName,
    handleMoveFolder: handleMoveOrCopy,
    handleRefresh,
    handleDownload,
    handleDoubleClick,
    handleReUploadFile,
    handleOnFileMenuClick,
    handleActionsByType,
    handleAssignFormFile,
    showFile,
    loading,
    currentFileOrFolder,
    currentFileOrFolderName,
    isCopyFolder: isCopy,
    isOperatingFolder,
    selectedFiles,
    setSelectedFiles,
    handleSelectAllFiles,
    handleDeselectAllFiles,
    handleSelectFile,
    handleOnMenuClick,
    handleFolderClick,
    handleOnRowDoubleClick,
    handleFetchPathChildren,
    setSelectedRow,
    fileActionErrors,
    successFiles,
    onChooseFileUpload,
    adjustFileOptions,
    handleOnCloseDownloadFile,
    showUploadResult,
    setShowUploadResult,
    //scan file hook
    currentPathBreadcrumbs,
    isGrid,
    setIsGrid,
    setFilePerPage,
    checkerNum
  }
}
