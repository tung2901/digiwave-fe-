import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { Search } from 'lucide-react'
import React from 'react'
import Image from 'next/image'

type Props = {
  name: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  disabled?: boolean
  error?: string
}
export const TextArea = ({
  name,
  onChange,
  value,
  placeholder,
  rows = 3,
  disabled = false,
  error
}: Props) => {
  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e.target.value)
  }

  return (
    <div>
      <TextField
        name={name}
        variant="filled"
        placeholder={placeholder}
        size="small"
        fullWidth
        hiddenLabel
        InputProps={{
          classes: {
            underline: ''
          }
        }}
        value={value}
        onChange={handleOnChange}
        multiline
        rows={rows}
        disabled={disabled}
      />
      {error && (
        <div className="flex items-center gap-x-1.5">
          <Image
            src="/icons/warning-circle.svg"
            alt="warning"
            height={20}
            width={20}
            className="mt-1.5"
          />
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>
        </div>
      )}
    </div>
  )
}
