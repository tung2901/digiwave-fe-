import React, { useEffect, useMemo, useState } from 'react'
import {
  ChevronRight,
  ChevronUp,
  Folder,
  FolderArchive,
  LockIcon,
  MoreVertical
} from 'lucide-react'
import { Path, TempPath } from '@/types/folder'
import { Dropdown, MenuOption } from './Dropdown'

import classNames from 'classnames'
// import { useScanStore } from '@/store/scan/scanStore'
import { folderStatusToColor } from '@/util/path'
import { StoreUnit } from '@/types/storeUnit'
import { get } from 'lodash'
import { DefaultLoading } from './Loading'
import { useUserStore } from '@/store/user/userStore'
import { NoDataDialog } from './NoData'
import { PRIMARY_COLOR } from '@/const/color'

type Props = {
  folder?: StoreUnit | TempPath
  actions?: MenuOption[]
  level?: number
  isTempPath?: boolean
  onItemClick?: (path: StoreUnit) => void
  onMenuClick?: (path: StoreUnit) => void
  currentFolder?: StoreUnit
  selectedTempPath?: TempPath
  loadingNodes?: any //Object with id as key and boolean as value
  isAdmin?: boolean
  showStatusColor?: boolean
  openNodes?: any
  onOpenNodesChange?: (nodeId: number, isOpen: boolean) => void
  controlOpen?: boolean
}

export const FileTree = ({
  folder,
  actions,
  onItemClick,
  onMenuClick,
  currentFolder,
  selectedTempPath,
  level = 1,
  isTempPath = false,
  isAdmin = false,
  loadingNodes = {},
  showStatusColor = true,
  openNodes = {},
  onOpenNodesChange,
  controlOpen = true
}: Props) => {
  // const [isOpen, setIsOpen] = useState(false)
  const [isSelected, setIsSelected] = useState(false)
  const [selfOpen, setSelfOpen] = useState(false)

  const currentUser = useUserStore((state) => state.user)
  const isOpen = useMemo(() => {
    if (!controlOpen) return selfOpen
    if (!folder || !folder.id) return false
    return get(openNodes, `[${folder!.id!}]`, false)
  }, [controlOpen, folder, openNodes, selfOpen])

  const handleMenuClick = () => {
    if (folder && !isTempPath) {
      onMenuClick?.(folder as StoreUnit)
    }
  }

  const handleItemClick = async () => {
    // if (isSelected) return
    if (!isOpen) onItemClick?.(folder as StoreUnit)
  }

  const handleToggleOpen = (event: React.MouseEvent<HTMLElement>) => {
    // event.stopPropagation()
    // event.preventDefault()
    // setIsOpen(!isOpen)
    controlOpen
      ? onOpenNodesChange?.(folder!.id!, !isOpen)
      : setSelfOpen(!selfOpen)
  }

  const folderOptionsByFolder = useMemo(() => {
    if (!folder || !folder.isFolder || !actions) return []
    const isEditable =
      isAdmin ||
      (folder.isVirtual && get(folder, 'uploader.id') === currentUser?.id!)

    return actions?.filter((action) => {
      if (!action.needEditPermission) return true
      else if (action.checkRoot && folder.isRoot) return false
      return isEditable
    })
  }, [actions, currentUser?.id, folder, isAdmin])

  useEffect(() => {
    if (currentFolder && folder) {
      setIsSelected(currentFolder.id === get(folder, 'id'))
    }
  }, [currentFolder, folder])

  useEffect(() => {
    if (selectedTempPath && folder && isTempPath) {
      setIsSelected(selectedTempPath.id === (folder as TempPath).id)
    }
  }, [folder, isTempPath, selectedTempPath])

  if (!folder)
    return (
      <div className="py-28">
        <NoDataDialog title="Không có cây thư mục" />
      </div>
    )

  const renderEmptyBoxes = () => {
    if (!level || level === 1) return null
    return (
      <div className="flex">
        {Array.from({ length: level - 1 }).map((_, index) => (
          <div
            key={index}
            className="w-4 h-10"
            onClick={handleToggleOpen}
          ></div>
        ))}
      </div>
    )
  }

  const renderPrefix = () => {
    const id = get(folder, 'id', null)
    if (id && get(loadingNodes, id, false))
      return <DefaultLoading width="16px" height="16px" color="#969699" />
    else
      return isOpen ? (
        <div className="h-10 flex items-center" onClick={handleToggleOpen}>
          <ChevronUp color="#969699" size={16} />
        </div>
      ) : (
        <div className="h-10 flex items-center" onClick={handleToggleOpen}>
          <ChevronRight color="#969699" size={16} />
        </div>
      )
  }

  const renderContent = () => {
    if (isOpen && folder.children && folder?.children.length > 0)
      return (
        <div>
          {folder?.children
            .filter((child) => child.isFolder)
            .map(
              (child, index) =>
                ((!isTempPath && child.isFolder) ||
                  (isTempPath &&
                    folder.children &&
                    folder.children.length > 0)) && (
                  <FileTree
                    folder={child}
                    key={index}
                    actions={actions}
                    level={level + 1}
                    isTempPath={isTempPath}
                    onItemClick={onItemClick}
                    selectedTempPath={selectedTempPath}
                    loadingNodes={loadingNodes}
                    onMenuClick={onMenuClick}
                    currentFolder={currentFolder}
                    isAdmin={isAdmin}
                    showStatusColor={showStatusColor}
                    openNodes={openNodes}
                    onOpenNodesChange={onOpenNodesChange}
                    controlOpen={controlOpen}
                  />
                )
            )}
        </div>
      )
  }

  return (
    <div className="text-sm">
      <div
        className={classNames(
          'flex items-center pl-2 hover:bg-blue-10 h-10 cursor-pointer border-l-4 border-transparent',
          isSelected && '!bg-blue-10 !border-l-4 !border-blue-50'
        )}
        onClick={handleItemClick}
      >
        <div className="flex grow items-center gap-x-1.5">
          {renderEmptyBoxes()}
          {renderPrefix()}
          {folder.isActionsAllowed ? (
            get(folder, 'assignFormFiles', []).length > 0 ? (
              <div>
                <FolderArchive
                  size={16}
                  color={
                    showStatusColor
                      ? folderStatusToColor(folder.status)
                      : PRIMARY_COLOR
                  }
                />
              </div>
            ) : (
              <div>
                <Folder
                  size={16}
                  color={
                    showStatusColor
                      ? folderStatusToColor(folder.status)
                      : PRIMARY_COLOR
                  }
                  strokeWidth={2.5}
                />
              </div>
            )
          ) : (
            <div>
              <LockIcon size={16} color="#7D7D80" />
            </div>
          )}
          <div>{folder?.name}</div>
        </div>
        {folder.isActionsAllowed && actions && (
          <Dropdown
            data={folderOptionsByFolder ?? []}
            onClick={handleMenuClick}
          >
            <div className="flex items-center justify-center p-3">
              <MoreVertical size={16} color="#7D7D80" />
            </div>
          </Dropdown>
        )}
      </div>
      {renderContent()}
    </div>
  )
}
