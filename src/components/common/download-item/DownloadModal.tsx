'use client'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible'
import { useDownloadModalStore } from '@/store/downloadModalStore'
import React, { useMemo } from 'react'
import { DownloadItem } from './DownloadItem'
import { get } from 'lodash'
import { X } from 'lucide-react'

export const DownloadModal: React.FC = () => {
  const [onClose, isShowing, title, content, downloadingItem, reset, close] =
    useDownloadModalStore((state) => [
      state.onClose,
      state.isShowing,
      state.title,
      state.content,
      state.downloadingItem,
      state.reset,
      state.close
    ])

  const handleClose = () => {
    reset()
    onClose?.()
    close()
  }

  const isDone = useMemo(() => {
    const items = Object.values(downloadingItem)
    return items.every((item) => get(item, 'isDone', false))
  }, [downloadingItem])

  const items = useMemo(() => {
    return Object.values(downloadingItem)
  }, [downloadingItem])

  const renderItems = (
    <div className="flex flex-col gap-y-2">
      {items.map((item, index) => {
        return (
          <div key={index}>
            <DownloadItem
              file={item}
              error={get(item, 'error', '')}
              done={get(item, 'isDone', false)}
            />
          </div>
        )
      })}
    </div>
  )

  return (
    isShowing && (
      <div className="absolute right-1 bottom-0 flex flex-col rounded-t-md min-w-[320px] bg-white border border-gray-20 p-3 z-[101]">
        <Collapsible defaultOpen={true}>
          <CollapsibleTrigger className="w-full">
            <div className="flex justify-between items-center w-full">
              <div className="text-blue-50 font-semibold">{title}</div>
              {isDone && (
                <div className="cursor-pointer" onClick={handleClose}>
                  <X size={16} color="gray" />
                </div>
              )}
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="border-t border-gray-20 mt-2 pt-2">
              {content && <div>{content}</div>}
              {renderItems}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    )
  )
}
