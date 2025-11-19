import React, { useState } from 'react'
import { Input } from './Input'

interface InputNumberProps {
  min: number
  max: number
  value?: number
  placeholder?: string
  onChange?: (value: number) => void
}

export const InputNumber: React.FC<InputNumberProps> = ({
  min,
  max,
  value = min,
  placeholder,
  onChange
}) => {
  const [inputValue, setInputValue] = useState<number>(value)

  const handleChange = (value: any) => {
    const newValue = parseInt(value, 10)

    if (!isNaN(newValue)) {
      const clampedValue = Math.min(Math.max(newValue, min), max)
      setInputValue(clampedValue)
      if (onChange) {
        onChange(clampedValue)
      }
    } else {
      setInputValue(min)
    }
  }

  const handleBlur = () => {
    if (inputValue < min) {
      setInputValue(min)
      onChange?.(min)
    }
    if (inputValue > max) {
      setInputValue(max)
      onChange?.(max)
    }
  }

  return (
    <Input
      type="number"
      value={inputValue}
      min={min}
      max={max}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
    />
  )
}
