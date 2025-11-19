import { AttendanceTaskType } from '@/types/attendance'
import { attendanceTaskTypeToLabel } from '@/util/attendance'
// import Select from '@mui/material/Select'
import React, { useEffect, useMemo, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '../ui/select'

type Props = {
  onChange: (value: string) => void
  value?: string
}

export const TaskTypeSelect = ({ onChange, value }: Props) => {
  const handleOnChange = (value: string) => {
    onChange?.(value)
  }

  return (
    <Select onValueChange={handleOnChange} value={value}>
      <SelectTrigger className="w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-10 flex items-center">
        <SelectValue placeholder="Chọn loại công việc" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Chấm công cho dự án</SelectLabel>
          <SelectItem value={AttendanceTaskType.CC}>Chấm công</SelectItem>
          <SelectItem value={AttendanceTaskType.CCOT}>Chấm công OT</SelectItem>
          <SelectItem value={AttendanceTaskType.NS}>Năng suất</SelectItem>
          <SelectItem value={AttendanceTaskType.NSOT}>Năng suất OT</SelectItem>
        </SelectGroup>
        <SelectGroup>
          <SelectLabel>Chấm công lương cơ bản</SelectLabel>
          <SelectItem value={AttendanceTaskType.CB}>Cơ bản</SelectItem>
          <SelectItem value={AttendanceTaskType.CBOT}>Cơ bản OT</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
