import { LottieAnim } from '@/components/common/LottieAnim'
import React from 'react'

const LoadingPage = () => {
  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <div className="flex flex-col justify-center items-center">
        {/* <LottieAnim width={320} height={320} /> */}
        <div className="loading loading-bars w-[64px] h-[64px] !bg-blue-50"></div>
        <div className="text-3xl text-center mt-6">Đang tải...</div>
      </div>
    </div>
  )
}

export default LoadingPage
