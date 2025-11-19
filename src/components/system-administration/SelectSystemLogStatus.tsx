import { ALL_OPTION } from '@/const/default'
import { SystemLogStatus } from '@/types/system'
import { systemLogStatusToLabel } from '@/util/log'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import React from 'react'

type Props = {
  onChange: (value: string) => void
  value?: string
}

export const SelectSystemLogStatus = ({ onChange, value }: Props) => {
  const fileStatuses = Object.values(SystemLogStatus).map((status) => ({
    label: systemLogStatusToLabel(status),
    value: status
  }))

  return (
    <Select
      className="min-w-[200px]"
      size="small"
      variant="filled"
      placeholder="Trạng thái"
      fullWidth
      hiddenLabel
      value={value}
      defaultValue={ALL_OPTION.value}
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
