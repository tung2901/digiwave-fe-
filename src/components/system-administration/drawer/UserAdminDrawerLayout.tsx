import React, { useEffect, useState } from 'react'
import { InfoTab } from './InfoTab'
import { GroupTab } from './GroupTab'
import { PasswordTab } from './PasswordTab'
import { X } from 'lucide-react'
import { useUserAdminStore } from '@/store/category-management/userAdminStore'
import classNames from 'classnames'

const TABS = {
  INFO: 'Info',
  GROUP: 'Group',
  PASSWORD: 'Password'
}

type Props = {
  handleUpdateUser: (formData: any) => Promise<void>
  handleDeleteUser: () => Promise<void>
}

export const UserAdminDrawerLayout = ({
  handleUpdateUser,
  handleDeleteUser
}: Props) => {
  const [drawer, setDrawer] = useUserAdminStore((state) => [
    state.drawer,
    state.toggleDrawer
  ])
  const [activeTab, setActiveTab] = useState(TABS.INFO)
  const handleClickTab = (tab: string) => {
    setActiveTab(tab)
  }

  const classCommon =
    'py-3 px-4 border-gray-200 text-center truncate cursor-pointer'
  const isActive =
    'bg-white font-semibold border-t-2 border-t-blue-500 border border-x-gray-200 border-t-2 border-b-0'

  useEffect(() => {
    setActiveTab(TABS.INFO)
  }, [drawer])

  return (
    <div className="grow flex flex-col bg-white h-screen relative w-[640px]">
      <div>
        <div className="flex p-4 items-center">
          <div className="grow text-xl font-medium">Thông tin chi tiết</div>
          <X
            size={16}
            strokeWidth={3}
            onClick={setDrawer}
            className="cursor-pointer"
          />
        </div>
        <div className="flex items-center w-full bg-gray-5 border-y border-gray-200">
          <div
            className={classNames(classCommon, {
              [isActive]: activeTab === TABS.INFO
            })}
            onClick={() => handleClickTab(TABS.INFO)}
          >
            Thông tin chung
          </div>
          <div
            className={classNames(classCommon, {
              [isActive]: activeTab === TABS.GROUP
            })}
            onClick={() => handleClickTab(TABS.GROUP)}
          >
            Nhóm quyền
          </div>
          <div
            className={classNames(classCommon, {
              [isActive]: activeTab === TABS.PASSWORD
            })}
            onClick={() => handleClickTab(TABS.PASSWORD)}
          >
            Mật khẩu
          </div>
        </div>
      </div>
      <div className="h-[calc(100%-108px)]">
        {activeTab === TABS.INFO && (
          <InfoTab
            handleUpdateUser={handleUpdateUser}
            handleDeleteUser={handleDeleteUser}
          />
        )}
        {activeTab === TABS.GROUP && (
          <GroupTab handleUpdateUser={handleUpdateUser} />
        )}
        {activeTab === TABS.PASSWORD && <PasswordTab />}
      </div>
    </div>
  )
}
