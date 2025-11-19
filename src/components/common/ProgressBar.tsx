import React from 'react'
import classNames from 'classnames'

type Props = {
  progress: number
}
export const ProgressBar = ({ progress }: Props) => {
  return (
    <div className={`w-full bg-gray-20 rounded-md h-[8px] drop-shadow-sm`}>
      <div
        className={classNames(
          'rounded-md h-[8px] transition-all ease-out duration-500',
          {
            'bg-blue-40 animate-pulse': progress < 100,
            'bg-[#66B98B]': progress === 100
          }
        )}
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  )
}

export const ErrorProgressBar = () => {
  return (
    <div className={`w-full bg-gray-20 rounded-md h-[8px] drop-shadow-sm`}>
      <div className="rounded-md h-[8px] bg-red-500 w-full"></div>
    </div>
  )
}
