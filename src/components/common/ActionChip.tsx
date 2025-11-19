import {
  fileActionToColor,
  fileActionToLabel,
  fileActionToTextColor
} from '@/util/file'
import React from 'react'

type Props = {
  action: string
}

export const ActionChip = ({ action }: Props) => {
  const BASE_CLASSES =
    'text-white text-xs rounded-full flex justify-center items-center py-1 w-fit px-3'

  return (
    <div
      className={BASE_CLASSES}
      style={{
        backgroundColor: fileActionToColor(action),
        color: fileActionToTextColor(action)
      }}
    >
      {fileActionToLabel(action)}
    </div>
  )
}
