import React from 'react'
import { LottieAnim } from './LottieAnim'

export const LoadingAnim = () => {
  return (
    <div className="w-full pt-10 flex flex-col justify-center items-center">
      <LottieAnim width={256} height={256} />
      <div className="text-xl -mt-10">Đang tải dữ liệu</div>
    </div>
  )
}
