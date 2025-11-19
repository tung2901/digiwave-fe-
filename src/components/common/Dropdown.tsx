import classNames from 'classnames'
import React, { PropsWithChildren, useRef, useState } from 'react'
import { Divider } from './Divider'

export type MenuOption = {
  className?: string
  icon?: React.ReactNode
  label: string
  isFileInput?: boolean
  isMultiple?: boolean
  onClick?: () => void
  onFileChange?: (files: FileList | null) => void
  inputType?: 'file' | 'folder'
  acceptType?: string
  divider?: boolean
  needEditPermission?: boolean
  checkRoot?: boolean
}

export const MenuItem = ({
  icon,
  label,
  onClick,
  className,
  isFileInput = false,
  isMultiple = false,
  inputType = 'file',
  acceptType = '.pdf',
  onFileChange
}: MenuOption) => {
  const inputFile = useRef(null)
  const BASE_CLASSES =
    'cursor-pointer py-2 px-3 hover:bg-blue-5 flex items-center gap-x-2'
  const inputOptions =
    inputType === 'file'
      ? {}
      : {
          directory: '',
          webkitdirectory: ''
        }

  const handleOnClick = () => {
    if (isFileInput) {
      ;(inputFile.current! as HTMLInputElement).value = ''
      ;(inputFile.current! as HTMLInputElement).click()
    } else {
      onClick?.()
    }
  }

  const handleOnFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation()
    event.preventDefault()
    const files = event.target.files

    onFileChange?.(files)
  }

  return (
    <div
      onClick={handleOnClick}
      className={classNames(BASE_CLASSES, className)}
    >
      {icon}
      {label}
      <input
        type="file"
        id="file"
        ref={inputFile}
        style={{ display: 'none' }}
        multiple={isMultiple}
        onChange={handleOnFileChange}
        accept={acceptType}
        {...inputOptions}
      />
    </div>
  )
}

export const Dropdown = ({
  data,
  children,
  onClick,
  hoverHighlight = true,
  className
}: PropsWithChildren<{
  data: MenuOption[]
  onClick?: () => void
  hoverHighlight?: boolean
  className?: string
}>) => {
  const [isOpen, setIsOpen] = useState(false)

  const handleOptionClick = (option: MenuOption) => {
    setIsOpen(false)
    option.onClick?.()
  }

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isOpen) onClick?.()
    setIsOpen(!isOpen)
  }

  return (
    <div
      className={classNames('dropdown dropdown-end', className)}
      tabIndex={0}
      role="button"
    >
      <div
        onClick={handleMenuClick}
        className={classNames(
          'cursor-pointer',
          hoverHighlight && 'hover:bg-blue-5'
        )}
      >
        {children}
      </div>

      {isOpen && (
        <ul
          tabIndex={0}
          className="dropdown-content menu bg-white z-50 w-52 p-0 shadow-xl"
        >
          {data.map((option) => (
            <div key={option.label}>
              {option.divider && <Divider />}
              <MenuItem
                icon={option.icon}
                label={option.label}
                onClick={() => handleOptionClick(option)}
                onFileChange={option.onFileChange}
                isFileInput={option.isFileInput}
                isMultiple={option.isMultiple}
                className={option.className}
                inputType={option.inputType}
              ></MenuItem>
            </div>
          ))}
        </ul>
      )}
    </div>
  )
}
