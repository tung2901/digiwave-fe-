'use client'

import { AlertCircle, Check, CheckCircle2, X } from 'lucide-react'
import React, { ReactNode, useState } from 'react'
import { Divider } from '../Divider'
import { Button } from '../Button'
import { LottieAnim } from '../LottieAnim'
import { useScanStore } from '@/store/scan/scanStore'
import { DOWNLOAD_FILE_STATUS } from '@/const/file'
import { useDownloadModalStore } from '@/store/downloadModalStore'

export const DownloadResultModal = () => {
  const [
    isShowingResult,
    resultTitle,
    resultContent,
    resultError,
    closeResult
  ] = useDownloadModalStore((state) => [
    state.isShowingResult,
    state.resultTitle,
    state.resultContent,
    state.resultError,
    state.closeResult
  ])

  const handleClose = () => {
    console.log('Unexpected Error')
    closeResult()
  }

  const renderContent = (
    <div className="flex flex-col items-center justify-center">
      {resultError ? (
        <AlertCircle size={96} color="red" />
      ) : (
        <CheckCircle2 size={96} color="#66B98B" />
      )}
      <div className="text-lg font-semibold text-center mx-auto w-[80%] mt-4">
        {resultTitle}
      </div>
      <div>{resultContent}</div>
    </div>
  )

  return (
    isShowingResult && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[408px] rounded-md p-8">
          {renderContent}

          <div className="flex justify-center mt-4">
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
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
