import { ALL_OPTION } from '@/const/default'
import { FileStatus } from '@/types/file'
import { fileStatusToLabel } from '@/util/file'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import React, { useEffect } from 'react'

type Props = {
  statuses: FileStatus[]
  onChange: (value: string) => void
  value?: string
}

export const FileStatusSelect = ({ onChange, value, statuses }: Props) => {
  const fileStatuses = statuses
    ? statuses.map((status) => ({
        label: fileStatusToLabel(status),
        value: status
      }))
    : []

  return (
    <Select
      size="small"
      variant="filled"
      placeholder="Trạng thái"
      fullWidth
      hiddenLabel
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <MenuItem key={ALL_OPTION.value} value={ALL_OPTION.value}>
        {ALL_OPTION.label}
      </MenuItem>
      {fileStatuses.map((item) => (
        <MenuItem key={item.value} value={item.value}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  )
}
