import React, { useEffect, useState } from 'react'
import CommonPanel from '../common/CommonPanel'
import { X } from 'lucide-react'
import { Divider } from '../common/Divider'
import { Button } from '../common/Button'
import { FileType } from '@/types/file'
import { DEFAULT_DOCS_PER_PAGE } from '@/const/default'
import { StoreUnit } from '@/types/storeUnit'
import { localStorageHelper } from '@/util/local-storage'
import qs from 'qs'
import { getStoreUnits } from '@/request/storeUnit'
import { useSnackBarStore } from '@/store/snackBarStore'
import { ColumnDef } from '@tanstack/react-table'
import { get } from 'lodash'
import Image from 'next/image'
import { StatusChip } from '../common/StatusChip'
import { formatFileSize } from '@/util/file'
import { truncateString } from '@/lib/utils'
import moment from 'moment'
import { CommonTable } from '../common/CommonTable'
import { useLoadingStore } from '@/store/loadingStore'
import { LottieAnim } from '../common/LottieAnim'
import { PDFViewerDialog } from '../common/PDFViewerDialog'
import { ReviewInputFileModal } from '../data-input-management/ReviewInputFileModal'

type Props = { show?: boolean; onClose?: () => void }

export const InputFailModal = ({ show, onClose }: Props) => {
  const [files, setFiles] = useState<StoreUnit[]>([])
  const [loading, setLoading] = useState(true)
  const [searchKey, setSearchKey] = useState('')

  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [docsPerPage, setDocsPerPage] = useState(DEFAULT_DOCS_PER_PAGE)

  const showError = useSnackBarStore((state) => state.error)

  const handleClose = () => {
    onClose?.()
  }

  const [showFile, setShowFile] = useState<StoreUnit>()
  const [showFileDialog, setShowFileDialog] = useState(false)

  const [showLoading, hideLoading] = useLoadingStore((state) => [
    state.show,
    state.hide
  ])

  const handleShowFile = (file: StoreUnit) => {
    if (!file) return
    setShowFile(file)
    setShowFileDialog(true)
  }

  const columns: ColumnDef<StoreUnit>[] = [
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
      accessorKey: 'size',
      header: 'Kích thước',
      cell: (info: any) => formatFileSize(info.getValue())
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

  const searchFiles = async () => {
    setLoading(true)
    try {
      const projectId = localStorageHelper.getItem<number>('projectId') || 1
      const filters = [
        {
          project: { id: { $eq: projectId } },
          inputDataError: {
            $null: false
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
        populate: ['uploader', 'userInput']
      })
      const res = await getStoreUnits(query)
      if (res) {
        setFiles(res.data)
        setTotalDocs(res.meta.pagination.total)
        setTotalPage(res.meta.pagination.pageCount)
      }
    } catch (error) {
      console.error(error)
      showError('Lỗi', 'Lỗi khi lấy danh sách file')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (show) {
      searchFiles()
    }
  }, [show, searchKey, page, docsPerPage])

  return (
    <CommonPanel show={show}>
      <ReviewInputFileModal
        show={showFileDialog}
        file={showFile}
        onClose={() => setShowFileDialog(false)}
      />

      <div className="relative mx-auto w-[80%] rounded-xl bg-white text-center max-h-[80%] flex flex-col">
        <div className="flex items-center justify-between py-4 px-6 w-full">
          <div className="text-lg font-semibold">Danh sách tài liệu bị lỗi</div>
          <button onClick={handleClose}>
            <X size={20} />
          </button>
        </div>
        <Divider />
        <div className="w-full h-full p-8 !text-start">
          {loading ? (
            <div className="w-full pt-10 flex flex-col justify-center items-center">
              <LottieAnim width={256} height={256} />
              <div className="text-xl -mt-10">Đang tải dữ liệu</div>
            </div>
          ) : (
            <CommonTable
              data={files}
              columns={columns}
              page={page}
              totalPage={totalPage}
              totalDocs={totalDocs}
              docsPerPage={docsPerPage}
              onPageChange={setPage}
              onPageSizeChange={setDocsPerPage}
              onRowClick={(row) => handleShowFile(row.original)}
            />
          )}
        </div>

        <div className="flex justify-center items-center p-4">
          <Button outlined onClick={onClose}>
            <div className="flex gap-x-2 items-center">Xác nhận</div>
          </Button>
        </div>
      </div>
    </CommonPanel>
  )
}
