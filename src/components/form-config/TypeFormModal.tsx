import { useSnackBarStore } from '@/store/snackBarStore'
import { Divider } from '@mui/material'
import { X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { Button } from '../common/Button'
import { FormFile } from '@/types/form'
import { get } from 'lodash'
import { NoData, NoDataDialog } from '../common/NoData'

type Props = {
  data: FormFile[]
  loading: boolean
  type: string
  typeLabel: string
  show: boolean
  onClose?: () => void
  onConfirm?: (selectedItems: number[]) => Promise<void>
  currentForms?: FormFile[]
}

export const TypeFormModal = ({
  show,
  onClose,
  onConfirm,
  loading,
  data = [],
  currentForms = []
}: Props) => {
  const [showError, showSuccess] = useSnackBarStore((state) => [
    state.error,
    state.success
  ])

  const [selectedItems, setSelectedItems] = useState<number[]>([])

  const handleCheckboxChange = (id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleClose = () => {
    onClose?.()
    setSelectedItems([])
  }

  const handleConfirm = async () => {
    await onConfirm?.(selectedItems)
    setSelectedItems([])
  }

  useEffect(() => {
    if (currentForms.length > 0) {
      setSelectedItems(currentForms.map((item) => item.id!))
    }
  }, [currentForms])

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="relative mx-auto flex flex-col bg-white w-[460px] rounded-none p-0">
          <div className="flex items-center justify-center py-4 px-6 w-full">
            <div className="text-lg font-semibold">Loại biểu mẫu</div>
          </div>
          <Divider />
          <div className="mb-4">
            <form className="px-6 py-4 flex flex-col gap-y-4">
              <div className="flex flex-col gap-2 my-2 text-sm text-gray-80">
                <div className="flex gap-1">
                  <div className="font-medium text-black mb-2">
                    Danh sách biểu mẫu
                  </div>
                </div>
                {!data ||
                  (data.length === 0 && (
                    <div className="mt-6">
                      <NoDataDialog />
                    </div>
                  ))}
                {data &&
                  data.length > 0 &&
                  data.map((item) => (
                    <div
                      className="flex items-center border-b border-gray-20 pb-2"
                      key={item.id}
                    >
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(get(item, 'id', 0))}
                        onChange={() =>
                          handleCheckboxChange(get(item, 'id', 0))
                        }
                      />
                      <div className="ml-2">{item.name}</div>
                    </div>
                  ))}
              </div>
            </form>
          </div>
          <Divider />
          <div className="flex justify-between p-6">
            <Button
              onClick={handleClose}
              size="small"
              outlined
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              disabled={loading}
            >
              Quay lại
            </Button>
            <Button
              className="btn bg-blue-50 hover:bg-blue-60 rounded-none"
              onClick={handleConfirm}
              loading={loading}
              disabled={
                loading ||
                !data ||
                data.length === 0 ||
                selectedItems.length === 0
              }
            >
              <span className="text-sm text-gray-0 font-medium">Xác nhận</span>
            </Button>
          </div>
        </div>
      </div>
    )
  )
}
