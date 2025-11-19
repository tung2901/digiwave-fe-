import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import React, { useEffect } from 'react'
import { UploadFileItem } from './UploadFileItem'
import { Divider } from '../common/Divider'
import { FileTree } from '../common/FileTree'
import { useScanStore } from '@/store/scan/scanStore'
import { VerticalDivider } from '../common/VerticalDivider'
import { formatFileSize } from '@/util/file'
import { convertTime } from '@/util/time'
import { Button } from '../common/Button'
import { useScanUpload } from '@/hooks/scan/scan-file/useScanUpload'
import { get } from 'lodash'

export const UploadFileDrawer = () => {
  const [
    estimatedDownloadTime,
    isFolderUpload,
    isUploading,
    uploadTree,
    uploadFiles,
    setDrawer,
    clearScanStore,
    uploadedCount,
    setUploadedCount,
    uploadSuccesses,
    uploadErrors
  ] = useScanStore((state) => [
    state.estimatedDownloadTime,
    state.isFolderUpload,
    state.isUploading,
    state.uploadTree,
    state.uploadFiles,
    state.setDrawer,
    state.clear,
    state.uploadedCount,
    state.setUploadedCount,
    state.uploadSuccesses,
    state.uploadErrors
  ])
  const {
    filesPerPage,
    filesRange,
    currentFiles,
    currentProgresses,
    currentErrors,
    handleNextPage,
    handlePrevPage,
    isFirstPage,
    isLastPage
  } = useScanUpload()

  const handleClose = () => {
    // clearScanStore()
    setDrawer(false)
    setUploadedCount(0)
  }

  return (
    <div className="flex grow">
      {isFolderUpload && (
        <>
          <div className="p-5 w-[360px] bg-gray-5">
            <div className="text-xl font-medium">Cấu trúc Folder</div>
            <div className="mt-2">
              <FileTree folder={uploadTree} isTempPath controlOpen={false} />
            </div>
          </div>
          <VerticalDivider />
        </>
      )}
      <div className="grow flex flex-col w-[480px] bg-white">
        <div className="p-5">
          <div className="flex items-start">
            <div className="grow text-xl font-medium">Tải lên File</div>
            {!isUploading && (
              <X
                size={16}
                strokeWidth={3}
                className="cursor-pointer"
                onClick={handleClose}
              />
            )}
          </div>
          <div className="mt-1 text-sm text-gray-70">
            Vui lòng không thoát trong quá trình file được tải lên
          </div>
        </div>
        <Divider />
        <div className="p-5 grow">
          <div className="text-sm text-gray-100">
            Tiến độ tải lên tài liệu:{' '}
            <span className="font-semibold">
              {uploadedCount} / {uploadFiles?.length} tài liệu
            </span>
          </div>
          <div className="text-sm text-gray-100">
            Tải lên thành công:{' '}
            <span className="text-green-500 font-semibold">
              {Object.keys(uploadSuccesses || {}).length} tài liệu
            </span>
          </div>
          <div className="text-sm text-gray-100">
            Tải lên thất bại:{' '}
            <span className="text-red-500 font-semibold">
              {Object.keys(uploadErrors || {}).length} tài liệu
            </span>
          </div>
          {estimatedDownloadTime && (
            <div className="text-gray-70 mt-1">
              Thời gian dự tính: {convertTime(estimatedDownloadTime ?? 0)}
            </div>
          )}
          <Divider className="my-4" />
          <div className="flex flex-col gap-y-5">
            {Array.from(currentFiles ?? []).map((file, index) => (
              <UploadFileItem
                key={index}
                file={{
                  name: file.name,
                  size: formatFileSize(file.size),
                  path: file.webkitRelativePath ?? ''
                }}
                progress={get(currentProgresses, index, 0)}
                error={get(currentErrors, index, '')}
              />
            ))}
          </div>
        </div>
        <div className="border-t border-b border-gray-20 mt-4 flex">
          <div className="py-2 px-3">Kết quả mỗi trang: {filesPerPage}</div>
          <VerticalDivider />
          <div className="p-2 grow">{filesRange}</div>
          <VerticalDivider />
          <div className="p-2 cursor-pointer" onClick={handlePrevPage}>
            <ChevronLeft size={20} color={isFirstPage ? '#AFAFB2' : 'black'} />
          </div>
          <VerticalDivider />
          <div className="p-2 cursor-pointer" onClick={handleNextPage}>
            <ChevronRight size={20} color={isLastPage ? '#AFAFB2' : 'black'} />
          </div>
        </div>
        <div className="flex justify-end p-4">
          <Button
            backgroundColor="#5A69CC"
            textColor="white"
            disabled={isUploading}
            onClick={handleClose}
          >
            Hoàn thành
          </Button>
        </div>
      </div>
    </div>
  )
}
