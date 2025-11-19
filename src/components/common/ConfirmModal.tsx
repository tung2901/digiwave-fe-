'use client'
import { X } from 'lucide-react'
import Image from 'next/image'
import React from 'react'

import { Button } from './Button'
import { useConfirmModalStore } from '@/store/confirmModalStore'
import { Divider } from './Divider'

export const ConfirmModal: React.FC = () => {
  const [
    close,
    isShowing,
    title,
    content,
    confirmText,
    cancelText,
    beforeConfirm,
    beforeClose
  ] = useConfirmModalStore((state) => [
    state.close,
    state.isShowing,
    state.title,
    state.content,
    state.confirmText,
    state.cancelText,
    state.beforeConfirm,
    state.beforeClose
  ])

  const handleClose = () => {
    beforeClose?.()
    close()
  }

  const handleConfirm = () => {
    beforeConfirm?.()
    close()
  }

  return (
    isShowing && (
      <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto w-[358px] gap-y-5 rounded-sm bg-white text-center">
          <div className="flex p-4">
            <div className="text-lg grow text-center">{title}</div>
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-4 top-4 inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2"
            >
              <X size={16} />
            </button>
          </div>
          <Divider />
          <div className="p-4">{content}</div>
          <div className="flex justify-center gap-x-5 mb-6">
            <Button onClick={handleClose} outlined className="border-gray-300">
              {cancelText}
            </Button>

            <Button onClick={handleConfirm} className="bg-blue-50 text-white">
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
