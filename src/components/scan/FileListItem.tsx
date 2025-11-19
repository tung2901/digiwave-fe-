import React, { useState } from 'react'
import { FilePDFIconSvg } from './FilePDFSvg'
import { FolderSvg } from './FolderSvg'
import { Dropdown, MenuOption } from '../common/Dropdown'
import { MoreVertical } from 'lucide-react'
import { fileToColor, formatFileSize } from '@/util/file'
import { get, set } from 'lodash'
import { useScanStore } from '@/store/scan/scanStore'
import { folderStatusToColor } from '@/util/path'
import Image from 'next/image'
import { StoreUnit } from '@/types/storeUnit'
import { Checkbox } from '@/components/ui/checkbox'
import { truncateString } from '@/lib/utils'
import { CommonTooltip } from '../ui/tooltip'
import { PRIMARY_COLOR } from '@/const/color'

type Props = {
  file: StoreUnit
  actions?: MenuOption[]
  onDoubleClick?: (file: StoreUnit) => void
  onCheckboxChange?: (id: number, isChecked: boolean) => void
  onMenuClick?: () => void
  showActions?: boolean
  showCheckbox?: boolean
  isChecked?: boolean
  showStatusColor?: boolean
}

export const FileListItem = ({
  file,
  actions,
  onDoubleClick,
  onCheckboxChange,
  onMenuClick,
  showActions = true,
  showCheckbox = false,
  isChecked = false,
  showStatusColor = true
}: Props) => {
  const [setSelectedPath, selectedFile] = useScanStore((state) => [
    state.setSelectedPath,
    state.setSelectedFile
  ])
  // const [isChecked, setIsChecked] = useState(false)
  const handleDoubleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    event.preventDefault()
    onDoubleClick?.(file)
    selectedFile(file)
  }
  const handleMenuClick = () => {
    if (file.isFolder) setSelectedPath(file)
    else selectedFile(file)
    onMenuClick?.()
  }

  const handleCheckboxChange = (checked: boolean) => {
    // setIsChecked(checked)
    onCheckboxChange?.(file.id!, checked)
  }

  const isCoverFile = !file.isFolder && file.isCover

  return (
    <div
      className="flex items-start gap-x-2 cursor-pointer w-full"
      onDoubleClick={handleDoubleClick}
    >
      <div className="min-w-[20px]">
        {showCheckbox && (
          <Checkbox
            checked={isChecked}
            // onChange={(checked: boolean) => handleCheckboxChange(checked)}
            onCheckedChange={(checked: boolean) =>
              handleCheckboxChange(checked)
            }
          />
        )}
      </div>
      <div className="grow">
        <div className="text-sm flex items-center gap-x-1.5">
          <div>
            {!file.isFolder ? (
              <FilePDFIconSvg
                color={showStatusColor ? fileToColor(file) : PRIMARY_COLOR}
                size={20}
              ></FilePDFIconSvg>
            ) : (
              <FolderSvg
                color={
                  showStatusColor
                    ? folderStatusToColor(get(file, 'status', ''))
                    : PRIMARY_COLOR
                }
                size={20}
              ></FolderSvg>
            )}
          </div>
          <div className="truncate grow">
            {truncateString(file.name, 28, 24, 4)}
          </div>
        </div>
        <div className="text-xs text-gray-60 truncate grow mt-1">
          <CommonTooltip content={file.path}>
            {truncateString(file.path, 28, 14, 14)}
          </CommonTooltip>
        </div>
      </div>

      <div className="text-sm truncate basis-[96px]">
        {file.size ? formatFileSize(get(file, 'size', 0)) : ''}
      </div>
      <div className="text-sm truncate basis-[96px]">
        {get(file, 'uploader.username', '--')}
      </div>
      <div className="text-sm text-green-600 basis-[48px]">
        {isCoverFile ? 'File Bìa' : ''}
      </div>
      <div className="basis-[16px]">
        {file.isActionsAllowed && showActions && (
          <Dropdown
            data={actions ?? []}
            onClick={handleMenuClick}
            className="dropdown-top"
          >
            <div className="flex items-center p-1">
              <MoreVertical size={16} color="#7D7D80" />
            </div>
          </Dropdown>
        )}
      </div>
    </div>
  )
}
