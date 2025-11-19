import { Divider } from '@mui/material'
import React, { PropsWithChildren, useMemo } from 'react'
import { AdminControlBar } from './AdminControlBar'
import { useUserStore } from '@/store/user/userStore'
import { PROJECT_ID_KEY } from '@/const/project'
import { localStorageHelper } from '@/util/local-storage'
import classNames from 'classnames'

type Props = {
  title: string;
  actions?: React.ReactNode;
  customClassName?: string
};

export const PageContent = ({
  title,
  children,
  actions,
  customClassName,
}: PropsWithChildren<Props>) => {
  const [isSuperAdmin, isProjectAdmin] = useUserStore((state) => [
    state.isSuperAdmin,
    state.isProjectAdmin
  ])

  const isAdmin = useMemo(() => {
    if (isSuperAdmin()) return true
    const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY)
    if (!projectId) return false
    return isProjectAdmin()
  }, [isProjectAdmin, isSuperAdmin])

  return (
    <div className="h-full flex flex-col">
      {isAdmin && <AdminControlBar />}
      <div className="bg-[url('/images/header-bg.png')] bg-center bg-cover bg-no-repeat px-10 h-[88px] flex items-center justify-between">
        <div className="text-displayXs text-gray-100 font-semibold">
          {title}
        </div>
        {actions}
      </div>
      <Divider></Divider>
      <div
        className={classNames(
          'grow', isAdmin ? 'h-[calc(100vh-88px-139px)]' : 'h-[calc(100vh-88px)]', customClassName
        )}
      >
        {children}
      </div>
    </div>
  );
};
