import { ALL_OPTION } from '@/const/default'
import { AttendanceRecordStatus } from '@/types/attendance'
import { attendanceStatusToLabel } from '@/util/attendance'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import React, { useEffect } from 'react'

type Props = {
  onChange: (value: string) => void
  value?: string
}

export const RecordStatusSelect = ({ onChange, value }: Props) => {
  const statuses = [
    AttendanceRecordStatus.DONE,
    AttendanceRecordStatus.PENDING
  ].map((status) => ({
    label: attendanceStatusToLabel(status),
    value: status
  }))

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
      {statuses.map((item) => (
        <MenuItem key={item.value} value={item.value}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  )
}
