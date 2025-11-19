import {
  fileStatusToColor,
  fileStatusToLabel,
  fileStatusToTextColor
} from '@/util/file'
import React from 'react'

type Props = {
  status: string
}
const BASE_CLASSES =
  'text-white text-xs rounded-full flex justify-center items-center py-1 w-fit px-3'

export const StatusChip = ({ status }: Props) => {
  return (
    <div
      className={BASE_CLASSES}
      style={{
        backgroundColor: fileStatusToColor(status),
        color: fileStatusToTextColor(status)
      }}
    >
      {fileStatusToLabel(status)}
    </div>
  )
}

export const ErrorChip = ({ status }: { status: string }) => {
  return (
    <div
      className={BASE_CLASSES}
      style={{
        backgroundColor: '#FF5759',
        color: 'white'
      }}
    >
      {status}
    </div>
  )
}
