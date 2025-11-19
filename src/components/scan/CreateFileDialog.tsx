import React, { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '../common/Button'

type Props = {
  onClick: (name: string) => void
  onClose: () => void
  loading: boolean
  show: boolean
  currentName?: string
  isFolder?: boolean
}

export const CreateFileDialog = ({
  onClick,
  onClose,
  loading,
  show,
  currentName,
  isFolder = true
}: Props) => {
  const [folderName, setFolderName] = useState(currentName ?? '')
  const isEdit = !!currentName

  useEffect(() => {
    setFolderName(currentName ?? '')
  }, [currentName])

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value
    setFolderName(newVal)
  }

  const handleConfirm = () => {
    onClick?.(folderName)
    setFolderName('')
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[368px] text-center p-4 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 !z-40">
          <div className="flex justify-between items-center border-gray-20 border-b mb-4 pb-4">
            <div className="text-xl text-gray-100">
              {!isEdit
                ? 'Tạo thư mục mới'
                : `Đổi tên ${isFolder ? 'thư mục' : 'file'}`}
            </div>
            <div
              onClick={!loading ? onClose : undefined}
              className="cursor-pointer"
            >
              <X size={20} color="#969699" />
            </div>
          </div>
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            Tên {isFolder ? 'thư mục' : 'file'}
          </div>
          <input
            type="text"
            className="input input-bordered w-full max-w-xs rounded-none border-t-0 border-r-0 border-l-0 border-b-2 border-gray-30 bg-gray-5"
            onChange={handleOnChange}
            value={folderName}
          />
          <div className="flex flex-wrap gap-2 justify-between mt-8">
            <div className="text-black" onClick={onClose}>
              <Button disabled={loading} outlined>
                Huỷ
              </Button>
            </div>

            <div onClick={handleConfirm}>
              <Button
                loading={loading}
                backgroundColor="#5A69CC"
                textColor="white"
              >
                {!isEdit ? '+ Thêm mới' : 'Đổi tên'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  )
}
