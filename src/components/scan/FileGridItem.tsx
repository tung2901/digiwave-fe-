import React, { useState } from 'react'
import { FilePDFIconSvg } from './FilePDFSvg'
import { FolderSvg } from './FolderSvg'
import { Dropdown, MenuOption } from '../common/Dropdown'
import { MoreVertical } from 'lucide-react'
import { fileToColor } from '@/util/file'
import { get, set } from 'lodash'
import { useScanStore } from '@/store/scan/scanStore'
import { folderStatusToColor } from '@/util/path'
import Image from 'next/image'
import { StoreUnit } from '@/types/storeUnit'
import { Checkbox } from '@/components/ui/checkbox'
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
  showError?: boolean
  showStatusColor?: boolean
}

export const FileGridItem = ({
  file,
  actions,
  onDoubleClick,
  onCheckboxChange,
  onMenuClick,
  showActions = true,
  showCheckbox = false,
  isChecked = false,
  showError = false,
  showStatusColor = true
}: Props) => {
  const [setSelectedPath, selectedFile] = useScanStore((state) => [
    state.setSelectedPath,
    state.setSelectedFile,
  ]);
  // const [isChecked, setIsChecked] = useState(false)
  const handleDoubleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    event.preventDefault();
    onDoubleClick?.(file);
    selectedFile(file);
  };
  const handleMenuClick = () => {
    if (file.isFolder) setSelectedPath(file);
    else selectedFile(file);
    onMenuClick?.();
  };

  const handleCheckboxChange = (checked: boolean) => {
    // setIsChecked(checked)
    onCheckboxChange?.(file.id!, checked);
  };

  const isCoverFile = !file.isFolder && file.isCover;
  const isIndexFile = !file.isFolder && file.isIndex;

  return (
    <div
      className="flex flex-col items-center cursor-pointer hover:bg-blue-5 p-4 relative w-[110px] h-[110px]"
      onDoubleClick={handleDoubleClick}
    >
      {isCoverFile && (
        <div className="absolute bottom-1 left-1 uppercase text-xs text-green-600">
          {/* <Image
            src="/icons/check-circle.svg"
            alt="warning"
            height={16}
            width={16}
          /> */}
          Bìa
        </div>
      )}
      {isIndexFile && (
        <div className="absolute bottom-1 left-1 uppercase text-xs text-green-600">
          Mục Lục
        </div>
      )}
      {showCheckbox && (
        <div className="absolute top-1 left-1">
          <Checkbox
            checked={isChecked}
            // onChange={(checked: boolean) => handleCheckboxChange(checked)}
            onCheckedChange={(checked: boolean) =>
              handleCheckboxChange(checked)
            }
          />
        </div>
      )}
      {file.isActionsAllowed && showActions && (
        <div className="absolute top-0 right-0">
          <Dropdown
            data={actions ?? []}
            onClick={handleMenuClick}
            className="dropdown-center"
          >
            <div className="flex items-center p-1">
              <MoreVertical size={16} color="#7D7D80" />
            </div>
          </Dropdown>
        </div>
      )}
      {!showActions && showError && (
        <div className="uppercase text-red-500 absolute right-1 top-1 text-xs">
          Lỗi
        </div>
      )}
      {!file.isFolder ? (
        <FilePDFIconSvg
          color={showStatusColor ? fileToColor(file) : PRIMARY_COLOR}
          size={48}
        ></FilePDFIconSvg>
      ) : (
        <FolderSvg
          color={
            showStatusColor
              ? folderStatusToColor(get(file, 'status', ''))
              : PRIMARY_COLOR
          }
          size={48}
        ></FolderSvg>
      )}
      <div className="text-xs mt-2.5 text-center truncate w-full">
        {file.name}
      </div>
    </div>
  );
};
