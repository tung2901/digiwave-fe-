import { ALL_OPTION } from '@/const/default'
import { FileAction, FileStatus } from '@/types/file'
import { fileActionToLabel, fileStatusToLabel } from '@/util/file'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import React, { useEffect } from 'react'

type Props = {
  actions: FileAction[]
  onChange: (value: string) => void
  value?: string
}

export const FileActionSelect = ({ onChange, value, actions }: Props) => {
  const fileActions = actions
    ? actions.map((action) => ({
        label: fileActionToLabel(action),
        value: action
      }))
    : []

  // useEffect(() => {
  //   onChange?.(allOption.value)
  // }, [])

  return (
    <Select
      size="small"
      variant="filled"
      placeholder="Hành động"
      fullWidth
      hiddenLabel
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <MenuItem key={ALL_OPTION.value} value={ALL_OPTION.value}>
        {ALL_OPTION.label}
      </MenuItem>
      {fileActions.map((item) => (
        <MenuItem key={item.value} value={item.value}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  )
}
