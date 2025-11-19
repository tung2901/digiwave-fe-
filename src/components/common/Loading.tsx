'use client'
import { useLoadingStore } from '@/store/loadingStore'
import React from 'react'
import { LottieAnim } from './LottieAnim'

export const Loading = () => {
  const [isShowing, content] = useLoadingStore((state) => [
    state.isShowing,
    state.content
  ])

  return isShowing ? (
    <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/90 text-6xl">
      <div className="flex flex-col items-center">
        {/* <span
          className="inline-block h-14 w-14 animate-spin rounded-full border-[3px] border-current border-t-transparent text-white/80"
          role="status"
          aria-label="loading"
        /> */}
        <LottieAnim height={360} width={360} />
        {content && (
          <div className="text-white text-2xl font-medium -mt-10">
            {content}
          </div>
        )}
      </div>
    </div>
  ) : null
}

type LoadingProps = {
  height?: string
  width?: string
  color?: string
}

export const DefaultLoading: React.FC<LoadingProps> = ({
  width = '20px',
  height = '20px',
  color = 'white'
}) => (
  <div
    className="animate-spin rounded-full border-[3px] border-current border-t-transparent"
    style={{ color: color, width: width, height: height }}
    role="status"
    aria-label="loading"
  ></div>
)
