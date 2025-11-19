import { Check, X } from 'lucide-react'
import React, { ReactNode, useState } from 'react'
import { Divider } from '../Divider'
import { Button } from '../Button'
import { LottieAnim } from '../LottieAnim'
import { useScanStore } from '@/store/scan/scanStore'
import { DOWNLOAD_FILE_STATUS } from '@/const/file'

type Props = {
  show: boolean
  isLoading: boolean
  onClose?: () => void
  content?: ReactNode
}

export const ModalDownloadItemLoading = ({
  show,
  onClose,
  content,
  isLoading
}: Props) => {
  const [downdFileStatus, urlDownLoadFile] = useScanStore((state) => [
    state.downdFileStatus,
    state.urlDownLoadFile
  ])
  const handleClose = () => {
    onClose?.()
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-none p-8">
          {/* <div className="flex items-center justify-end py-4 px-6 w-full">
            <button onClick={handleClose} disabled={isLoading}>
              <X size={20} color="black" />
            </button>
          </div> */}
          {downdFileStatus === DOWNLOAD_FILE_STATUS.LOADING ? (
            <>
              <LottieAnim height={150} width={200} />
              <div className="text-lg font-semibold text-center mx-auto w-[80%] mt-4">
                Đang nén dữ liệu... Thời gian phụ thuộc vào lượng file, xin vui
                lòng không tắt cửa sổ
              </div>
            </>
          ) : downdFileStatus === DOWNLOAD_FILE_STATUS.SUCCESS ? (
            <>
              <div className="rounded-full w-[80px] h-[80px] bg-green-600 flex items-center justify-center mx-auto">
                <Check width={40} height={40} color="white" />
              </div>
              <div className="text-lg font-semibold text-center mx-auto w-[80%] mt-4">
                Lưu dữ liệu thành công!
              </div>
              {urlDownLoadFile && (
                <div className="text-xs font-normal text-center mx-auto w-[80%] mt-2">
                  Đường dẫn: {urlDownLoadFile}
                </div>
              )}
              <div className="text-xs font-normal text-center mx-auto w-[80%] mt-2">
                Vui lòng kiểm tra dữ liệu trên máy chủ.
              </div>
            </>
          ) : (
            <>
              <div className="rounded-full w-[200px] h-[200px] bg-[#DE1135] flex items-center justify-center">
                <div className="text-gray-25 text-2xl font-bold">!</div>
              </div>
              <div className="text-lg font-semibold text-center mx-auto w-[80%] mt-4">
                Lưu dữ liệu thất bại!
              </div>
            </>
          )}

          <div className="flex justify-center mt-4">
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              loading={isLoading}
              onClick={handleClose}
            >
              <span className="text-sm text-gray-0 font-medium">
                Hoàn Thành
              </span>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
