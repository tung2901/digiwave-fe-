import { useSnackBarStore } from '@/store/snackBarStore'
import { Divider } from '@mui/material'
import { X } from 'lucide-react'
import React, { useState, useEffect } from 'react'
import { Button } from '../common/Button'

type Props = {
  loading: boolean
  type: string
  typeLabel: string
  show: boolean
  onClose?: () => void
  onConfirm?: (isNewForm: boolean) => Promise<void>
}

export const SelectTypeCategoryModal = ({
  show,
  onClose,
  onConfirm,
  loading
}: Props) => {
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [isNewForm, setIsNewForm] = useState(true)

  useEffect(() => {
    if (show) {
      setIsNewForm(true)
    }
  }, [show])

  const handleCheckboxChange = (value: boolean) => {
    setIsNewForm(value)
  }

  const handleClose = () => {
    onClose?.()
  }

  const handleConfirm = async () => {
    onConfirm?.(isNewForm)
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[480px] rounded-none p-0">
          <div className="flex items-center justify-center py-4 px-6 w-full">
            <div className="text-lg font-semibold">Chọn loại danh mục</div>
            {/* <button onClick={handleClose} disabled={loading}>
              <X size={20} />
            </button> */}
          </div>
          <Divider />
          <div className="mb-2">
            <div className="m-4 p-4 border border-gray-20 showdown-sm">
              <label className="text-sm font-medium text-gray-100">
                <input
                  type="checkbox"
                  checked={isNewForm}
                  onChange={() => handleCheckboxChange(true)}
                />
                <span className="ml-2">Danh mục mới</span>
              </label>
              <div className="text-sm font-normal text-gray-70 ml-5">
                Tạo một danh mục từ đầu
              </div>
            </div>
            <div className="m-4 p-4 border border-gray-20 showdown-sm">
              <label className="text-sm font-medium text-gray-100">
                <input
                  type="checkbox"
                  checked={!isNewForm}
                  onChange={() => handleCheckboxChange(false)}
                />
                <span className="ml-2">Từ danh mục chung</span>
              </label>
              <div className="text-sm font-normal text-gray-70 ml-5">
                Chọn danh mục có sẵn từ danh mục chung của hệ thống
              </div>
            </div>
          </div>
          <Divider />
          <div className="flex justify-between p-4">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              disabled={loading}
            >
              Thoát
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleConfirm}
              loading={loading}
            >
              <span className="text-sm text-gray-0 font-medium">Tiếp theo</span>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
