'use client'
import LoadingPage from '@/app/loading'
import { APP_URL } from '@/const/appUrl'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { useRouter } from 'next/navigation'
import { PropsWithChildren, useEffect, useState } from 'react'

export const AuthenticatedGuard = ({ children }: PropsWithChildren) => {
  const [authenticated, setAuthenticated] = useState(false)
  const router = useRouter()
  const [isAuthenticated, setUserInfo] = useUserStore((state) => [
    state.isAuthenticated,
    state.setUserInfo
  ])

  const showError = useSnackBarStore((state) => state.error)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(APP_URL.LOGIN)
      // showError('Lỗi', ' Bạn không có quyền truy cập trang này')
      return
    }
    setAuthenticated(true)
  }, [isAuthenticated, router, showError])

  return !authenticated ? <LoadingPage /> : children
}
