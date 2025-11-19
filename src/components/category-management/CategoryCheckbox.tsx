import { CategoryType } from '@/types/category'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'
import React from 'react'
import Image from 'next/image'

type Props = {
  type?: CategoryType
  entries?: {
    id: number
    name: string
  }[]
  onChangeCheckBox?: (value: { id: number; name: string }[]) => void
  value?: { id: number; name: string }[]
  defaultValue?: { id: number; name: string }[]
  placeholder?: string
  error?: string
  readOnly?: boolean
}

export const CategoryCheckbox = ({
  onChangeCheckBox,
  defaultValue = [],
  placeholder,
  entries = [],
  error,
  readOnly
}: Props) => {
  const handleCheckboxChange = (id: number, name: string) => {
    if (!defaultValue) {
      const updatedValue = [{ id, name }]
      onChangeCheckBox?.(updatedValue)
    } else {
      const updatedValue = defaultValue.find((item) => item.id === id)
        ? defaultValue.filter((item) => item.id !== id)
        : [...defaultValue, { id, name }]
      onChangeCheckBox?.(updatedValue)
    }
  }

  return (
    <>
      <FormControl component="fieldset" error={!!error}>
        {placeholder && <FormLabel component="legend">{placeholder}</FormLabel>}
        <FormGroup>
          {entries.map((entry) => (
            <FormControlLabel
              key={entry.id}
              control={
                <Checkbox
                  checked={
                    !defaultValue
                      ? false
                      : defaultValue.find((item) => item.id === entry.id)
                      ? true
                      : false
                  }
                  onChange={() => handleCheckboxChange(entry.id, entry.name)}
                  disabled={readOnly}
                />
              }
              label={entry.name}
            />
          ))}
        </FormGroup>
      </FormControl>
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
    </>
  )
}
