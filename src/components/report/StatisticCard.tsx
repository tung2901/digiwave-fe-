import classNames from 'classnames'
import React from 'react'

type Props = {
  className?: string
  data?: any
}

export const StatisticCard = ({ className, data }: Props) => {
  const handleOnClick = () => {
    data.onClick?.()
  }

  return (
    <div
      className={classNames(
        'p-4 border border-gray-20 bg-gray-0 h-full flex flex-col',
        !!data.onClick && 'cursor-pointer'
      )}
      onClick={handleOnClick}
    >
      <div className="flex items-start text-sm font-medium gap-x-2 grow">
        {/* <div className="pt-0.5">{data?.icon}</div> */}
        <div className="text-gray-60">{data?.label}</div>
      </div>
      <div className="font-medium text-displaySm text-gray-100 mt-2">
        {data?.value}
      </div>
    </div>
  )
}
