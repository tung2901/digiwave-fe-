import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { assign } from 'lodash'
import { Search } from 'lucide-react'
import React from 'react'

type Props = {
  type?: string
  name?: string
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  startAdornment?: React.ReactNode
  disabled?: boolean
  minRows?: number
}
export const InputField = ({
  type = 'text',
  name,
  onChange,
  value,
  placeholder,
  startAdornment,
  disabled = false,
  minRows
}: Props) => {
  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.value)
  }

  const InputProps = {
    // startAdornment: (
    //   <InputAdornment position="start">
    //     <Search />
    //   </InputAdornment>
    // ),
    startAdornment: startAdornment,
    disableUnderline: true, // Disable the default underline
    sx: {
      backgroundColor: '#FAFAFA',
      borderBottom: '1px solid #E1E2E5' // Add a solid line
    }
    // classes: {
    //   underline: "",
    // },
  }
  if (disabled) {
    assign(InputProps, { style: { backgroundColor: 'white' } })
  }

  return (
    <TextField
      type={type}
      name={name}
      variant="filled"
      placeholder={placeholder}
      size="small"
      fullWidth
      hiddenLabel
      InputProps={InputProps}
      value={value}
      onChange={handleOnChange}
      disabled={disabled}
      className={disabled ? 'bg-white' : ''}
      minRows={minRows}
      multiline={minRows ? true : false}
    />
  )
}
