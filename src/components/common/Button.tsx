'use client'
import classNames from 'classnames'
import Image from 'next/image'
import React, { PropsWithChildren, ReactNode } from 'react'

const BASE_CLASS =
  'flex items-center justify-center px-4 py-2.5 text-center text-sm'

type Props = {
  textColor?: string
  backgroundColor?: string
  className?: string
  disabled?: boolean
  outlined?: boolean
  loading?: boolean
  urlIcon?: string
  iconElement?: ReactNode
  onClick?: () => void
  wide?: boolean
  highlight?: boolean
  id?: string
  [key: string]: unknown
}

export const Button = ({
  textColor,
  backgroundColor,
  disabled,
  size,
  className,
  outlined,
  highlight,
  urlIcon,
  loading,
  wide,
  children,
  onClick,
  iconElement,
  id,
  ...rest
}: PropsWithChildren<Props>) => {
  const classes = classNames([
    BASE_CLASS,
    loading || disabled ? 'cursor-default opacity-70' : '',
    outlined && 'bg-gray-5 border border-gray-200',
    highlight && 'bg-gray-5 border !border-gray-1000',
    wide && 'w-full',
    className
  ])

  const handleOnClick = () => {
    onClick && onClick()
  }

  const style = {
    backgroundColor: !outlined && !highlight ? backgroundColor : 'white',
    color: !outlined && !highlight ? textColor : 'black'
  }

  return (
    <button
      id={id}
      onClick={handleOnClick}
      type="button"
      disabled={disabled || loading}
      className={classes}
      style={style}
      {...rest}
    >
      {loading ? (
        <span
          className={classNames(
            'inline-block h-6 w-6 animate-spin border-[3px] border-current border-t-transparent rounded-full'
          )}
          role="status"
          aria-label="loading"
        />
      ) : (
        <div className="flex items-center justify-center">
          {urlIcon && (
            <Image
              className="mr-2"
              src={urlIcon}
              width={16}
              height={16}
              alt="button icon"
            />
          )}
          {iconElement}
          {children}
        </div>
      )}
    </button>
  )
}
