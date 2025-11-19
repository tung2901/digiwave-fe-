import React, { useState } from 'react'
import { Button } from '../common/Button'
import { X } from 'lucide-react'
import { FileTree } from '../common/FileTree'
import { StoreUnit } from '@/types/storeUnit'
import { useFolderTree } from '@/hooks/folder-tree/useFolderTree'

type Props = {
  module: string
  role?: string
  onClick: (path: StoreUnit) => void
  onClose: () => void
  show: boolean
  tree?: StoreUnit
  isCopy?: boolean
  isFolder?: boolean
  loading?: boolean
}

export const MoveFileDialog = ({
  onClick,
  onClose,
  show,
  isCopy = false,
  isFolder = false,
  module,
  role,
  loading
}: Props) => {
  const { tree, loadingNodes, handleFetchPath } = useFolderTree(module, role)
  const [selectedFolder, setSelectedFolder] = useState<StoreUnit>()

  const handleSelectFolder = async (path: StoreUnit) => {
    await handleFetchPath(path.id!, true)
    setSelectedFolder(path)
  }
  const handleFinish = async () => {
    if (selectedFolder) {
      onClick(selectedFolder)
    }
  }

  return (
    show && (
      <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black/60">
        <div className="bg-white absolute w-[368px] text-center p-4 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 !z-40 h-[640px] flex flex-col">
          <div className="flex justify-between items-center border-gray-20 border-b mb-4 pb-4">
            <div className="text-xl text-gray-100">
              {isCopy
                ? `Sao chép ${isFolder ? 'thư mục' : 'file'}`
                : `Di chuyển ${isFolder ? 'thư mục' : 'file'}`}
            </div>
            <div onClick={onClose} className="cursor-pointer">
              <X size={20} color="#969699" />
            </div>
          </div>
          <div className="text-sm text-gray-70 mb-2 font-medium text-start">
            {isCopy
              ? 'Lựa chọn thư mục cha để nhận các file copy'
              : 'Lựa chọn địa điểm di chuyển đến'}
          </div>
          <div className="grow overflow-y-auto">
            <FileTree
              folder={tree}
              onItemClick={handleSelectFolder}
              selectedTempPath={selectedFolder}
              loadingNodes={loadingNodes}
              controlOpen={false}
              showStatusColor={false}
              isTempPath
            ></FileTree>
          </div>
          <div className="flex flex-wrap gap-2 justify-between py-2 mt-6">
            <div className="text-black" onClick={onClose}>
              <Button disabled={loading} outlined>
                Huỷ
              </Button>
            </div>

            <div onClick={handleFinish}>
              <Button
                loading={loading}
                backgroundColor="#5A69CC"
                textColor="white"
              >
                {isCopy ? 'Sao chép' : 'Di chuyển'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  )
}
