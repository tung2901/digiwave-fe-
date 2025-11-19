import { useProject } from '@/hooks/project/useProject'
import { reuploadFile, uploadStoreUnit } from '@/request/storeUnit'
import { useScanStore } from '@/store/scan/scanStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { StoreUnit } from '@/types/storeUnit'
import { handleError } from '@/util/error'
import { localStorageHelper } from '@/util/local-storage'
import {
  buildTreeFromFolder,
  getAllPathFromFiles,
  getDirectoryPath
} from '@/util/path'
import { getNetworkUploadSpeed } from '@/util/speed-test'
import { get, random } from 'lodash'
import { useEffect, useMemo, useState } from 'react'

export const useScanUpload = () => {
  //TODO: Change number of files per page by dropdown
  const filesPerPage = 9
  const [currentPage, setCurrentPage] = useState(1)

  const [
    selectedPath,
    currentFolder,
    uploadFiles,
    uploadProgresses,
    uploadErrors,
    setUploadDrawer,
    setIsFolderUpload,
    setIsUploading,
    setUploadFiles,
    setUploadTree,
    setUploadProgress,
    setEstimatedDownloadTime,
    setUploadError,
    setUploadSuccess,
    increaseUploadedCount,
    clearScanStore
  ] = useScanStore((state) => [
    state.selectedPath,
    state.currentFolder,
    state.uploadFiles,
    state.uploadProgresses,
    state.uploadErrors,
    state.setDrawer,
    state.setIsFolderUpload,
    state.setIsUploading,
    state.setUploadFiles,
    state.setUploadTree,
    state.setUploadProgress,
    state.setEstimatedDownloadTime,
    state.setUploadError,
    state.setUploadSuccess,
    state.increaseUploadedCount,
    state.clear
  ])
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const totalPages = useMemo(() => {
    if (!uploadFiles || uploadFiles.length === 0) return 1
    return Math.ceil(uploadFiles.length / filesPerPage)
  }, [uploadFiles])

  const currentFiles = useMemo(() => {
    if (!uploadFiles) return []
    return Array.from(uploadFiles).slice(
      (currentPage - 1) * filesPerPage,
      currentPage * filesPerPage
    )
  }, [currentPage, uploadFiles])

  const currentProgresses = useMemo(
    () => currentFiles.map((file, index) => get(uploadProgresses, index)),
    [currentFiles, uploadProgresses]
  )

  const currentErrors = useMemo(
    () => currentFiles.map((file, index) => get(uploadErrors, index)),
    [currentFiles, uploadErrors]
  )

  const filesRange = useMemo(() => {
    if (!uploadFiles || uploadFiles.length === 0) return `0-0 / 0`
    return `${(currentPage - 1) * filesPerPage + 1}-${
      currentPage * filesPerPage > uploadFiles?.length
        ? uploadFiles?.length
        : currentPage * filesPerPage
    }/ ${uploadFiles?.length}`
  }, [currentPage, uploadFiles])

  const isFirstPage = currentPage === 1
  const isLastPage = currentPage === totalPages

  const estimateDownloadTime = async (files: FileList) => {
    const estimatedUploadSpeedInBps = await getNetworkUploadSpeed()
    const totalSize = Array.from(files).reduce(
      (acc, file) => acc + file.size,
      0
    )
    const uploadTimeInSeconds =
      totalSize / parseFloat(estimatedUploadSpeedInBps)
    return uploadTimeInSeconds
  }

  const onChooseFileUpload = async (
    tempPath: StoreUnit,
    fileList: FileList | null,
    isFolderUpload: boolean
  ) => {
    //TODO: Check type of file
    clearScanStore()
    const files = Array.from(fileList!).filter(
      (file) => file.size > 0 && file.type === 'application/pdf'
    )
    if (!files || files.length === 0) {
      showError('Lỗi', 'Vui lòng chọn thư mục có chứa file PDF!')
      return
    }

    setIsFolderUpload(isFolderUpload)
    setUploadDrawer(true)
    setUploadFiles(files)
    setIsUploading(true)

    if (isFolderUpload) {
      const paths = getAllPathFromFiles(files)
      const tempTree = buildTreeFromFolder(paths)
      setUploadTree(tempTree)
    }

    // const downloadTime = await estimateDownloadTime(files)
    // setEstimatedDownloadTime(downloadTime)

    const fileArray = Array.from(files ?? [])
    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i]
      try {
        const formData = new FormData()
        formData.append('files', file)
        formData.append('parentId', tempPath.id!.toString())
        if (isFolderUpload)
          formData.append(
            'folderPath',
            getDirectoryPath(file.webkitRelativePath)
          )
        await uploadStoreUnit(
          formData,
          (progress) => {
            setUploadProgress(i, progress)
          },
          isFolderUpload
        )
        increaseUploadedCount()
        setUploadProgress(i, 100)
        setUploadSuccess(i, file)
      } catch (error) {
        const errorMessage = await handleError(error)
        console.error('upload error: ', error)
        setUploadError(i, errorMessage, file)
      }
    }

    if (!uploadErrors || Object.keys(uploadErrors).length === 0) {
      showSuccess('Thành công', 'Tải lên các file thành công!')
    } else {
      showError('Lỗi', 'Có lỗi xảy ra khi tải file lên!')
    }
    setIsUploading(false)
  }

  const onChooseFileReUpload = async (
    fileList: FileList | null,
    fileId: number
  ) => {
    clearScanStore()
    if (!fileList || fileList.length === 0) {
      showError('Lỗi', 'Bạn chưa chọn file để tải lên!')
      return
    }

    //TODO: Check type of file
    const files = Array.from(fileList).filter(
      (file) => file.size > 0 && file.type === 'application/pdf'
    )
    if (!files || files.length === 0) {
      showError('Lỗi', 'Vui lòng chọn thư mục có chứa file PDF!')
      return
    }
    if (files.length > 1) {
      showError('Lỗi', 'Chỉ được chọn 1 file để tải lên!')
      return
    }

    setUploadDrawer(true)
    setUploadFiles(files)
    setIsUploading(true)

    // const downloadTime = await estimateDownloadTime(files)
    // setEstimatedDownloadTime(downloadTime)

    const promises = Array.from(files ?? []).map(async (file, index) => {
      try {
        const formData = new FormData()
        formData.append('files', file)
        formData.append('fileId', fileId.toString())
        await reuploadFile(formData, (progress) => {
          setUploadProgress(index, progress)
        })
        increaseUploadedCount()
        setUploadProgress(index, 100)
      } catch (error) {
        const errorMessage = await handleError(error)
        console.error(error)
        setUploadError(index, errorMessage, file)
      }
    })
    await Promise.all(promises)

    // await fetchProjectTree(projectId)
    // await fetchAllFilesAndFolders(currentFolder!)

    // showSuccess('Thành công', 'Tải lên các file thành công!')
    if (!uploadErrors || Object.keys(uploadErrors).length === 0) {
      showSuccess('Thành công', 'Tải lên các file thành công!')
    } else {
      showError('Lỗi', 'Có lỗi xảy ra khi tải file lên!')
    }
    setIsUploading(false)
  }

  const handleNextPage = () => {
    if (currentPage + 1 > totalPages) return
    setCurrentPage(currentPage + 1)
  }

  const handlePrevPage = () => {
    if (currentPage - 1 < 1) return
    setCurrentPage(currentPage - 1)
  }

  return {
    onChooseFileUpload,
    onChooseFileReUpload,
    filesPerPage,
    totalPages,
    filesRange,
    currentFiles,
    currentProgresses,
    currentErrors,
    currentPage,
    handleNextPage,
    handlePrevPage,
    isFirstPage,
    isLastPage
  }
}
