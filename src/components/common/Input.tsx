'use client'
import classNames from 'classnames'
import { Check, Circle, CircleX, Eye, EyeOff, X } from 'lucide-react'
import Image from 'next/image'
import React, { ReactNode, useEffect, useRef, useState } from 'react'

type Props = {
  value?: any
  defaultValue?: string
  type: string
  customInputClassNames?: string
  customClassNames?: string
  error?: string
  placeholder?: string
  clearable?: boolean
  hiddenValidate?: boolean
  onChange?: (value: any) => void
  onBlur?: () => void
  readOnly?: boolean
  [key: string]: unknown
}
const BASE_CLASS =
  'w-full border-b border-gray-20 bg-gray-5 px-3 py-2 outline-none min-h-[40px] flex items-center'
const BASE_INPUT_CLASS =
  'mr-2 w-full text-lg font-normal outline-none bg-gray-5'
export const Input = ({
  value,
  error,
  type = 'text',
  onChange,
  placeholder,
  onBlur,
  customInputClassNames,
  customClassNames,
  clearable,
  hiddenValidate,
  readOnly,
  defaultValue,
  ...rest
}: Props) => {
  const [showPassword, setshowPassword] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value
    onChange && onChange(newVal)
  }
  const handleOnBlur = () => {
    onBlur && onBlur()
    if (inputRef.current) {
      inputRef.current.classList.add('border-gray-20')
      inputRef.current.classList.remove('!border-20')
      if (!error) {
        inputRef.current.classList.remove('!border-b')
      }
    }
  }
  const handleShowPassword = () => {
    setshowPassword((prev) => !prev)
  }
  const handleClearValue = () => {
    onChange && onChange('')
  }
  const handleFocus = () => {
    if (inputRef.current) {
      inputRef.current.classList.remove('border-gray-20')
      inputRef.current.classList.add('!border-1')
      inputRef.current.classList.add('!border-gray-200')
    }
  }

  useEffect(() => {
    if (defaultValue) onChange?.(defaultValue)
  }, [defaultValue, onChange])

  return (
    <>
      <div
        ref={inputRef}
        className={classNames(
          BASE_CLASS,
          readOnly && 'bg-white',
          error &&
          'border-b-1 !border-[#DE1135] focus:!border-[#DE1135] text-sm',
          // value &&
          // "border-lightBlue-500 border-2",
          // !error &&
          customClassNames
        )}
      >
        <div className="flex w-full items-center text-base font-bold">
          <input
            type={showPassword ? 'text' : type}
            lang="en-US"
            className={classNames(
              BASE_INPUT_CLASS,
              customInputClassNames,
              readOnly && 'bg-white'
            )}
            placeholder={placeholder || ''}
            value={value}
            onChange={handleOnChange}
            onBlur={handleOnBlur}
            onFocus={handleFocus}
            readOnly={readOnly}
            defaultValue={defaultValue}
            {...rest}
          />
          {(value || Number(value) > 0) && !error && (
            <div className={classNames('mr-2', hiddenValidate && 'hidden')}>
              <div className="rounded-full w-4 h-4 bg-green-600 flex items-center justify-center">
                <Check width={12} height={12} color="white" />
              </div>
            </div>
          )}
          {value && clearable && (
            <div
              // type="button"
              onClick={handleClearValue}
              className={classNames(type === 'password' && 'mr-2')}
            >
              <div className="rounded-full w-4 h-4 bg-gray-500 flex items-center justify-center">
                <X width={12} height={12} color="white" />
              </div>
            </div>
          )}
          {type === 'password' && (
            <div onClick={handleShowPassword}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </div>
          )}
        </div>
      </div>
      {error && (
        <div className="flex items-center gap-x-1.5">
          <div className="rounded-full w-4 h-4 bg-[#DE1135] flex items-center justify-center mt-1.5">
            <div className='text-gray-25 text-xs font-bold'>!</div>
          </div>
          <p className="mt-2 self-start text-sm text-[#DE1135]">{error}</p>{' '}
        </div>
      )}
    </>
  )
}
