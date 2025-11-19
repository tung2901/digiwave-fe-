import { Divider } from '@/components/common/Divider'
import { RadioGroupItem } from '@/components/ui/radio-group'
import classNames from 'classnames'
import React from 'react'

type Props = {
  isSelected: boolean
  onSelect?: (value: string) => void
  title: string
  description: string
  icon?: React.ReactNode | JSX.Element
  value: string
  className?: string
  notice?: string
}

export const RoleCard = ({
  isSelected,
  onSelect,
  icon,
  title,
  description,
  value,
  className,
  notice
}: Props) => {
  const handleSelect = () => {
    onSelect?.(value)
  }

  return (
    <div
      className={classNames(
        'flex flex-col justify-start items-center p-6 text-center cursor-pointer',
        className,
        !isSelected
          ? 'border-gray-20 border shadow-md'
          : 'border-blue-50 border-[3px]'
      )}
      onClick={handleSelect}
    >
      <div className="w-12 h-12 flex items-center justify-center bg-blue-50 text-white">
        {icon}
      </div>
      <div className="font-medium text-sm mt-3">{title}</div>
      <div className="text-xs text-gray-70 mt-0.5 grow">{description}</div>
      <Divider className="my-2" />
      <div className="text-[9px] text-red-600 mt-0.5 grow">{notice}</div>
      <div className="mt-2">
        <RadioGroupItem
          onClick={handleSelect}
          value={value}
          checked={isSelected}
        />
      </div>
    </div>
  )
}
