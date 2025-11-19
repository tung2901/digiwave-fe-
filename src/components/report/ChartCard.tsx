import classNames from 'classnames'
import { EllipsisVertical, Filter } from 'lucide-react'
import React, { PropsWithChildren } from 'react'

type Props = PropsWithChildren<{
  customClassName?: string
  data?: any,
  title?: string,
  content?: React.ReactNode,
}>

export const ChartCard = ({ title, children, customClassName }: Props) => {
  return (
    <div className={classNames('w-full border border-gray-20 bg-gray-0 relative', customClassName)}>
      <div className='flex justify-between border-b border-gray-20'>
        <div className='p-4 py-2.5 text-sm font-medium'>{title}</div>
        <div className='flex'>
          {/* <div className='border-l border-l-gray-20 p-3 flex items-center'>
            <Filter className='text-gray-60' width={16} height={16}></Filter>
          </div> */}
          {/* <div className='border-l border-l-gray-20 p-3 flex items-center'>
            <EllipsisVertical className='text-gray-60' width={16} height={16}></EllipsisVertical>
          </div> */}
        </div>
      </div>
      <div>
        {children}
      </div>
    </div>
  )
}
