import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { useSnackBarStore } from '@/store/snackBarStore'
import { FileReceived } from '@/types/file-received'
import { ColumnDef } from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import moment from 'moment'
import { get } from 'lodash'
import { EyeIcon } from 'lucide-react'
import { formatFileSize } from '@/util/file'
import { FileStatus, ScanError, VerificationStatus } from '@/types/file'
import { receiveVerificationFile } from '@/request/verification-scan/verification'
import qs from 'qs'
import { getFiles, verificationScanFile } from '@/request/file'
import { FileType } from '@/types/file'
import { useUserStore } from '@/store/user/userStore'
import Image from 'next/image'
import { localStorageHelper } from '@/util/local-storage'
import { StoreUnit } from '@/types/storeUnit'

export const useVerificationScan = () => {
  const [loading, setLoading] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [drawer, setDrawer] = useState(false)

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const [modalState, setModalState] = useState({
    receiveFile: false,
    reviewFile: false,
    requireRescan: false
  })

  const [formReceivedData, setFormReceivedData] = useState<FileReceived>({
    numberOfCoverFiles: 0,
    numberOfFiles: 0
  })

  const [currentFile, setCurrentFile] = useState<StoreUnit>()
  const [description, setDescription] = useState<ScanError>()
  const [status, setStatus] = useState<VerificationStatus>(
    VerificationStatus.VERIFICATIONED
  )

  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [scanVerificationScanFiles, setScanVerificationScanFiles] = useState<
    StoreUnit[]
  >([])

  const [user] = useUserStore((state) => [state.user])

  const fetchVerificationScanFiles = async () => {
    try {
      const query = qs.stringify({
        populate: ['userVerification', 'uploader', 'userInput'],
        filters: {
          userVerification: {
            id: {
              $eq: user?.id.toString()
            }
          },
          status: FileStatus.VERIFICATION_SCAN,
          isFolder: false,
          isVirtual: false,
          project: {
            id: {
              $eq: localStorageHelper.getItem<number>('projectId')
            }
          }
        }
      })
      const response = await getFiles(query)
      setScanVerificationScanFiles(response.data)
    } catch (error) {}
  }

  const handleRefresh = async () => {
    setLoading(true)
    try {
      await fetchVerificationScanFiles()
      showSuccess('Thành công', 'Làm mới thành công')
    } catch (error) {
      showError('Lỗi', 'Làm mới thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleReceiveFile = async () => {
    setLoading(true)
    try {
      const body = {
        type: FileStatus.SCAN,
        numberFiles: formReceivedData.numberOfFiles,
        numberCoverFiles: formReceivedData.numberOfCoverFiles,
        projectId: localStorageHelper.getItem<number>('projectId') || 0
      }
      await receiveVerificationFile(body)
      await fetchVerificationScanFiles()
      showSuccess('Thành công', 'Nhận file thành công')
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Nhận file thất bại')
    } finally {
      setModalState((prev) => ({ ...prev, receiveFile: false }))
      setFormReceivedData({
        numberOfCoverFiles: 0,
        numberOfFiles: 0
      })
      setLoading(false)
    }
  }

  const handleVerificationScanFile = async (
    status: VerificationStatus,
    description: ScanError
  ) => {
    setStatus(status)
    setDescription(description)
    setLoading(true)
    try {
      const body = {
        fileId: get(currentFile, 'id', 0),
        status: status,
        description,
        projectId: localStorageHelper.getItem<number>('projectId') || 0
      }
      await verificationScanFile(body)
      await fetchVerificationScanFiles()
      setModalState((prev) => ({
        ...prev,
        reviewFile: false
      }))
      showSuccess('Thành công', 'Yêu cầu thành công')
    } catch (error) {
      console.log('Unexpected Error')
      showError('Lỗi', 'Yêu cầu thất bại')
    } finally {
      setLoading(false)
    }
  }

  const handleOnChange = (key: string, value: string) => {
    let newValue = parseInt(value)
    if (isNaN(parseInt(value)) || value === '') {
      newValue = 0
    }
    setFormReceivedData((prevState) => ({
      ...prevState,
      [key]: newValue
    }))
  }

  const handleToggleReceiFileModal = () => {
    setModalState((prev) => ({ ...prev, receiveFile: !prev.receiveFile }))
  }

  const handleToggleReviewFileModal = (file: StoreUnit) => {
    setCurrentFile(file)
    setModalState((prev) => ({ ...prev, reviewFile: !prev.reviewFile }))
  }

  const handleCloseReviewFileModal = () => {
    setCurrentFile(undefined)
    setModalState((prev) => ({ ...prev, reviewFile: false }))
  }

  const handleToggleRequireScanModal = () => {
    setModalState((prev) => ({ ...prev, requireRescan: !prev.requireRescan }))
  }

  const columns: ColumnDef<StoreUnit>[] = useMemo(
    () => [
      {
        header: 'STT',
        cell: ({ row }) => <span>{row.index + 1}</span>
      },
      {
        accessorKey: 'name',
        header: 'Tên'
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
        accessorKey: 'size',
        header: 'Kích thước',
        cell: (info: any) => formatFileSize(info.getValue())
      },
      {
        accessorKey: 'createdAt',
        header: 'Ngày tạo',
        cell: (info: any) => (
          <span>{moment(info.getValue()).format('DD/MM/yyyy hh:mm:ss')}</span>
        )
      },
      {
        accessorKey: 'userVerification',
        header: 'Người quét',
        cell: (info: any) => get(info.getValue(), 'username', '')
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          return (
            <EyeIcon
              size={20}
              className="cursor-pointer"
              onClick={() => handleToggleReviewFileModal(row.original)}
            />
          )
        },
        size: 20
      }
    ],
    []
  )

  useEffect(() => {
    if (user?.id) {
      fetchVerificationScanFiles()
    }
  }, [user])

  return {
    loading,
    columns,
    page,
    totalPage,
    totalDocs,
    docsPerPage,
    scanVerificationScanFiles,
    currentFile,
    setPage,
    setDocsPerPage,
    searchKey,
    setSearchKey,
    modalState,
    handleRefresh,
    handleToggleReceiFileModal,
    handleToggleReviewFileModal,
    handleToggleRequireScanModal,
    handleReceiveFile,
    formReceivedData,
    setFormReceivedData,
    handleOnChange,
    handleCloseReviewFileModal,
    handleVerificationScanFile,
    setDescription,
    setStatus
  }
}
