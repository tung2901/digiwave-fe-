import React from 'react'
import Image from 'next/image'
import classNames from 'classnames'

type Props = {
  title?: string
  customClasses?: string
}

export const NoData = ({
  title = 'Không có dữ liệu nào tồn tại',
  customClasses
}: Props) => {
  return (
    <div
      className={classNames(
        'flex flex-col justify-center items-center py-12',
        customClasses
      )}
    >
      <Image src={'/images/box.png'} alt={''} width={170} height={142}></Image>
      <span className="text-gray-70 text-md mt-12">{title}</span>
    </div>
  )
}

export const NoDataDialog = ({
  title = 'Không có dữ liệu nào tồn tại',
  customClasses
}: Props) => {
  return (
    <div
      className={`flex flex-col justify-center items-center ${customClasses}`}
    >
      <Image src={'/images/box.png'} alt={''} width={100} height={80}></Image>
      <span className="text-gray-70 text-sm mt-6">{title}</span>
    </div>
  )
}
