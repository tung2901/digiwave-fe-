import { NavigateOptions } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { useRouter as useNextRouter, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import NProgress from 'nprogress'
import { useLoadingStore } from '@/store/loadingStore'

export const useRouter = () => {
  const router = useNextRouter()
  const pathname = usePathname()
  const [setIsShowingNextLoading] = useLoadingStore((state) => [
    state.setIsShowingNextLoading
  ])

  const replace = useCallback(
    (href: string, options?: NavigateOptions) => {
      if (href !== pathname) {
        NProgress.start()
        // setIsShowingNextLoading(true)
        router.replace(href, options)
      }
    },
    [router, pathname]
  )

  const push = useCallback(
    (href: string, options?: NavigateOptions) => {
      if (href !== pathname) {
        NProgress.start()
        // setIsShowingNextLoading(true)
        router.push(href, options)
      }
    },
    [router, pathname]
  )

  return {
    ...router,
    replace,
    push
  }
}
