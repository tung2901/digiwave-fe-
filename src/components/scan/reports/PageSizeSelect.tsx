'use client'
import React, { useEffect, useMemo, useState } from 'react'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import { useUserSelect } from '@/hooks/useUserSelect'
import { User } from '@/types/user'
import { PAGE_SIZE } from '@/types/file'
import { ALL_OPTION } from '@/const/default'

type Props = {
  onChange: (value: string) => void
  value?: string
}
export const PageSizeSelect = ({ onChange, value }: Props) => {
  // const [listUser, setListUser] = useState<User[]>()

  const filePageOptions = Object.values(PAGE_SIZE).map((size) => ({
    label: size,
    value: size
  }))

  return (
    <Select
      size="small"
      variant="filled"
      fullWidth
      hiddenLabel
      value={value}
      defaultValue={ALL_OPTION.value}
      onChange={(e) => onChange(e.target.value)}
    >
      <MenuItem key={ALL_OPTION.label} value={ALL_OPTION.value}>
        {ALL_OPTION.label}
      </MenuItem>
      {filePageOptions.map((item) => (
        <MenuItem key={item.value} value={item.value}>
          {item.label}
        </MenuItem>
      ))}
    </Select>
  )
}
