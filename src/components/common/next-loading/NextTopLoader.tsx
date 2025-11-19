'use client'

import Loader from 'nextjs-toploader'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import * as NProgress from 'nprogress'
import { useLoadingStore } from '@/store/loadingStore'

export const NextTopLoader = () => {
  const pathname = usePathname()
  const router = useRouter()
  const [isShowingNextLoading, setIsShowingNextLoading] = useLoadingStore(
    (state) => [state.isShowingNextLoading, state.setIsShowingNextLoading]
  )

  // useEffect(() => {
  //   NProgress.done();
  //   setIsShowingNextLoading(false)
  // }, [pathname, router])
  return (
    <>
      {isShowingNextLoading && (
        <div className="fixed left-0 top-0 z-[100] flex h-full w-full items-center justify-center bg-black/90 text-6xl">
          <div className="flex flex-col items-center">
            <div className="text-white text-2xl font-medium -mt-10">
              Đang tải...
            </div>
          </div>
        </div>
      )}
      <Loader height={12} showAtBottom color="#2970ff" showSpinner={false} />
    </>
  )
}
