import React, { PropsWithChildren } from 'react'
import { AdminControlBar } from './AdminControlBar'
import classNames from 'classnames'
import { useUserStore } from '@/store/user/userStore'
import { Button } from '../common/Button'
import { useRouter } from 'next/navigation'
import { APP_URL } from '@/const/appUrl'
import { useSnackBarStore } from '@/store/snackBarStore'

type Props = {
  title: string
  subtitle?: string
}
export const MainPageLayout = ({
  children,
  title,
  subtitle
}: PropsWithChildren<Props>) => {
  const [isSuperAdmin, isProjectAdmin, clear] = useUserStore((state) => [
    state.isSuperAdmin,
    state.isProjectAdmin,
    state.clear
  ])
  const router = useRouter()
  const showSuccess = useSnackBarStore((state) => state.success)

  const handleUserInfo = () => {
    router.push(APP_URL.USER_INFORMATION)
  }

  const handleLogout = () => {
    clear()
    router.push(APP_URL.LOGIN)
    showSuccess('Thành công', 'Đăng xuất thành công')
  }

  return (
    <div className="flex flex-col h-screen">
      {/* header */}
      <div>
        {(isSuperAdmin() || isProjectAdmin(false)) && <AdminControlBar />}
        <div
          className={classNames(
            "w-full bg-blue-0 bg-center bg-[url('/images/wave.png')] bg-cover bg-no-repeat flex items-center justify-between px-10",
            subtitle ? 'h-[120px]' : 'h-[96px]'
          )}
        >
          <div>
            <div className="text-gray-100 text-displaySm font-medium">
              {title}
            </div>
            {subtitle && (
              <div className="text-gray-100 text-md mt-1">{subtitle}</div>
            )}
          </div>
          <div className="flex items-center gap-x-3">
            <Button onClick={handleUserInfo} className="bg-blue-50 text-white">
              Thông tin người dùng
            </Button>
            <Button
              onClick={handleLogout}
              className="border-red-500 !text-red-500"
              outlined
            >
              Đăng xuất
            </Button>
          </div>
        </div>
      </div>

      {/* main */}
      <div className="flex grow">
        <main className="grow bg-white p-10">{children}</main>
      </div>
    </div>
  )
}
