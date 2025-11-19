import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileStatus, FileType } from '@/types/file'
import { localStorageHelper } from '@/util/local-storage'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import moment from 'moment'
import qs from 'qs'
import { useEffect, useMemo, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import Image from 'next/image'
import { User } from '@/types/user'
import { useLoadingStore } from '@/store/loadingStore'
import { getStoreUnits } from '@/request/storeUnit'
import { useProject } from '@/hooks/project/useProject'
import { truncateString } from '@/lib/utils'
import { StoreUnit } from '@/types/storeUnit'
import { PROJECT_ID_KEY } from '@/const/project'
import { useScanUpload } from '../scan-file/useScanUpload'
import { useScanActions } from '../scan-file/useScanActions'
import { DEFAULT_FILE_PER_PAGE } from '@/const/file'

export const useScanAdjust = () => {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<User[]>([])

  const [searchKey, setSearchKey] = useState('')
  const [filterUploader, setFilterUploader] = useState<User>()
  const [searchFilesKey, setSearchFilesKey] = useState('')

  const [errorFiles, setErrorFiles] = useState<StoreUnit[]>([])
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  //show file
  const [currentFile, setCurrentFile] = useState<StoreUnit>()
  const [showFile, setShowFile] = useState<StoreUnit>()
  const [showFileDialog, setShowFileDialog] = useState(false)
  const [loadingFiles, setLoadingFiles] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const handleRefresh = async () => {
    if (!currentFolder) return
    setLoadingFiles(true)
    try {
      await handleFetchParentFiles(currentFolder.id!)
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingFiles(false)
    }
  }

  const {
    files,
    filePage,
    fileOptions,
    loading: loadingActions,
    selectedFiles,
    totalFilePage,
    totalFiles,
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
    setFiles,
    setCurrentFolder,
    onChooseFileUpload,
    setFilePage,
    setTotalFiles,
    setTotalFilePage
  } = useScanActions(handleRefresh, true)

  const { onChooseFileReUpload } = useScanUpload()

  const columns: ColumnDef<FileType>[] = [
    {
      header: 'STT',
      cell: ({ row }) => <span>{row.index + 1}</span>
    },
    {
      accessorKey: 'name',
      header: 'Tên file',
      cell: (info: any) => (
        <span className="text-truncate">{info.getValue()}</span>
      ),
      size: 280
    },
    {
      accessorKey: 'isCover',
      header: 'Bìa',
      cell: ({ row }) => {
        const isCover = get(row, 'original.isCover', false)
        return (
          isCover && (
            <Image
              src="/icons/check-circle.svg"
              alt="warning"
              height={16}
              width={16}
            />
          )
        )
      }
    },
    {
      id: 'path',
      header: 'Vị trí',
      cell: ({ row }: any) =>
        truncateString(
          get(row, 'original.path', '--'),
          get(row, 'original.path', '--')?.length - 1 || 0,
          12,
          12
        )
    },
    {
      accessorKey: 'createdAt',
      header: 'Ngày tạo',
      cell: (info: any) => (
        <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
      )
    },
    {
      header: 'Người upload',
      cell: ({ row }) => <span>{get(row, 'original.uploader.username')}</span>
    }
  ]

  const handleShowFile = (file: StoreUnit) => {
    if (!file) return
    setShowFile(file)
    setShowFileDialog(true)
  }

  const searchFiles = useDebouncedCallback(async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
      const filters = [
        {
          project: { id: { $eq: projectId } },
          isFolder: false,
          status: {
            $in: [
              FileStatus.VERIFICATION_SCAN,
              FileStatus.PENDING_VERIFICATION_SCAN
            ]
          },
          scanError: {
            $notNull: true
          },
          isVirtual: false
        }
      ] as any[]
      if (searchKey) filters.push({ name: { $contains: searchKey } })
      const query = qs.stringify({
        filters: {
          $and: filters
        },
        pagination: {
          page: page,
          pageSize: docsPerPage
        },
        sort: ['updatedAt:desc', 'createdAt:desc'],
        populate: {
          uploader: {
            fields: ['id', 'username']
          },
          userInput: {
            fields: ['id', 'username']
          },
          parent: {
            fields: ['id', 'name', 'path']
          }
        }
      })
      const res = await getStoreUnits(query)
      if (res) {
        setErrorFiles(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
        setFiles([])
      }
      //TODO: Get total page and total docs from meta
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách file')
    } finally {
      setLoading(false)
    }
  }, 500)

  const handleOnErrorFileClick = async (file: StoreUnit) => {
    if (!file || !file.parent) return
    await handleFetchParentFiles(get(file, 'parent.id', -1))
    setCurrentFile(file)
    setCurrentFolder(file.parent)
  }

  const handleFetchParentFiles = async (parentId: number) => {
    if (!parentId) return
    try {
      setLoadingFiles(true)
      const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
      const query = qs.stringify({
        filters: {
          parent: { id: parentId },
          isFolder: false,
          project: { id: projectId },
          status: {
            $in: [
              FileStatus.SCAN,
              FileStatus.PENDING_VERIFICATION_SCAN,
              FileStatus.VERIFICATION_SCAN
            ]
          }
        },
        populate: {
          uploader: {
            fields: ['id', 'username']
          },
          userInput: {
            fields: ['id', 'username']
          },
          parent: {
            fields: ['id', 'name', 'path']
          }
        },
        pagination: {
          page: filePage,
          pageSize: DEFAULT_FILE_PER_PAGE
        },
        sort: ['name:asc']
      })
      const res = await getStoreUnits(query)
      if (res) {
        setFiles(res.data)
        setTotalFiles(get(res, 'meta.pagination.total', 0))
        setTotalFilePage(get(res, 'meta.pagination.pageCount', 1))
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingFiles(false)
    }
  }

  const filteredFiles = useMemo(() => {
    if (!searchFilesKey) return files
    const filtered = files.filter(
      (f) => f.name.includes(searchFilesKey) || f.path.includes(searchFilesKey)
    )
    return filtered
  }, [files, searchFilesKey])

  const handleUpload = async (
    fileList: FileList | null,
    isFolderUpload: boolean
  ) => {
    if (!fileList || fileList.length === 0) {
      showError('Lỗi', 'Bạn chưa chọn file để tải lên!')
      return
    }
    if (!currentFolder) {
      showError('Lỗi', 'Xin vui lòng chọn thư mục trước khi tải file lên!')
      return
    }
    await onChooseFileUpload(currentFolder, fileList, isFolderUpload)
    await handleRefresh()
  }

  const handleReUploadFile = async (fileList: FileList | null) => {
    setLoading(true)
    try {
      if (!showFile) return
      await onChooseFileReUpload(fileList, showFile.id!)
      await showSuccess('Thành công', 'Tải lại file thành công!')
      if (showFile.scanError) await searchFiles()
      else await handleRefresh()
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Không thể tải lại file!')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchFiles()
  }, [searchKey, page, docsPerPage])

  useEffect(() => {
    if (currentFolder) {
      handleFetchParentFiles(currentFolder.id!)
    }
  }, [filePage, currentFolder])

  return {
    //from scan actions hook
    fileOptions,
    loadingActions,
    loadingFiles,
    selectedFiles,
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
    onChooseFileUpload,
    users,
    loading,
    columns,
    files,
    filePage,
    totalFiles,
    totalFilePage,
    currentFile,
    filteredFiles,
    errorFiles,
    searchKey,
    filterUploader,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    setSearchKey,
    setFilterUploader,
    setPage,
    setDocsPerPage,
    setFilePage,
    searchFilesKey,
    setSearchFilesKey,
    handleOnErrorFileClick,
    //show file
    showFile,
    showFileDialog,
    setShowFileDialog,
    handleShowFile,
    handleRefresh,
    handleReUploadFile,
    handleUpload
  }
}
