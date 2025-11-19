import {
  Bell,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  LogOut,
  Menu,
  User
} from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { SideMenu } from './SideMenu'
import classNames from 'classnames'
import { useUserStore } from '@/store/user/userStore'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useRouter } from 'next/navigation'
import { useProjectStore } from '@/store/projectStore'
import { useProject } from '@/hooks/project/useProject'
import { localStorageHelper } from '@/util/local-storage'
import { SYSTEM_NAME } from '@/const/system'
import { Divider } from '../common/Divider'
import { UserProvider } from '../hoc/UserProvider'

type Props = {
  children: React.ReactNode
}

const MenuLayout = ({ children }: Props) => {
  const [showMenu, setShowMenu] = useState(true)
  const [clear] = useUserStore((state) => [state.clear])
  const [showSuccess] = useSnackBarStore((state) => [state.success])
  const router = useRouter()

  const currentProject = useProjectStore((state) => state.currentProject)
  const { fetchProject } = useProject()

  const handleFetchProject = async () => {
    const projectId = localStorageHelper.getItem<number>('projectId') || 1
    if (projectId && !currentProject) {
      await fetchProject(projectId)
    }
  }

  const handleMenu = () => {
    setShowMenu(!showMenu)
  }

  useEffect(() => {
    handleFetchProject()
  }, [])

  return (
    <UserProvider>
      <div className="flex flex-col h-screen">
        {/* header */}
        <div className="flex grow h-full">
          <div
            className={classNames(
              'sticky top-0 left-0 self-start h-full',
              showMenu ? 'min-w-[280px] w-[280px] flex flex-col' : 'w-0',
              ' bg-blue-100 transition-width duration-200 ease-in-out'
            )}
          >
            {showMenu && (
              <>
                <div className="w-full h-12 text-white flex justify-between items-center p-3 bg-blue-100">
                  <div className="flex gap-x-5 items-center">
                    <div className="flex items-center gap-x-3">
                      {/* <div onClick={handleMenu} className="cursor-pointer">
                      <Menu />
                    </div> */}
                      <div>{SYSTEM_NAME}</div>
                    </div>
                  </div>
                </div>
                <Divider className="!bg-gray-80" />
                <SideMenu />
              </>
            )}
          </div>

          <div className="grow relative">
            <main className="grow bg-white h-full">{children}</main>
            {showMenu && (
              <div
                className="absolute top-[48px] -left-[2px] z-30 bg-blue-100 cursor-pointer rounded-r-lg p-2"
                onClick={handleMenu}
              >
                <ChevronLeft size={20} color="#fff" />
              </div>
            )}
            {!showMenu && (
              <div
                className="absolute top-[48px] -left-[2px] z-30 bg-blue-100 cursor-pointer rounded-r-lg p-2"
                onClick={handleMenu}
              >
                <ChevronRight size={20} color="#fff" />
              </div>
            )}
          </div>
        </div>
      </div>
    </UserProvider>
  )
}

export default MenuLayout
