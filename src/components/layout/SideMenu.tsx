'use client'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useUserStore } from '@/store/user/userStore'
import { ROLE_CODE } from '@/types/applicationRole'
import {
  SYSTEM_GUEST_CODE,
  SYSTEM_INFORMATION_CHECK_CODE,
  SYSTEM_INFORMATION_CODE,
  SYSTEM_SCAN_ADJUST_CODE,
  SYSTEM_SCAN_CHECK_CODE,
  SYSTEM_SCAN_CODE,
  SYSTEM_TAG
} from '@/const/system'
import { localStorageHelper } from '@/util/local-storage'
import { usePathname } from 'next/navigation'
import { useProjectStore } from '@/store/projectStore'
import { get } from 'lodash'
import classNames from 'classnames'
import { Dropdown } from '../common/Dropdown'
import {
  ArrowDown,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleUserRound,
  Divide,
  LogOut,
  User2Icon
} from 'lucide-react'
import { useSnackBarStore } from '@/store/snackBarStore'
import { APP_URL } from '@/const/appUrl'
import { Divider } from '../common/Divider'
import { useRouter } from '@/hooks/custom/useRouter'

interface MenuItem {
  key: string
  label: string
  icon: string
  subItems: { key: string; label: string; class: string; isAllowed: boolean }[]
  class: string
  isAllowed?: boolean
}

export const SideMenu = () => {
  const [user, isSuperAdmin, isProjectAdmin, clear] = useUserStore((state) => [
    state.user,
    state.isSuperAdmin,
    state.isProjectAdmin,
    state.clear
  ])
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const currentProject = useProjectStore((state) => state.currentProject)
  const [isClient, setIsClient] = useState(false)

  const showSuccess = useSnackBarStore((state) => state.success)

  const isRoleAllowed = useCallback(
    (roleCode: string) => {
      const projectId = localStorageHelper.getItem<number>('projectId')
      if (!user || !user.groups || user.groups.length === 0 || !projectId) {
        return false
      }
      if (isSuperAdmin() || isProjectAdmin()) return true
      return user.groups.some(
        (group) =>
          group.roles && group.roles.some((role) => role.code === roleCode)
      )
    },
    [isProjectAdmin, isSuperAdmin, user]
  )

  const isGroupAllowed = useCallback(
    (groupCode: string) => {
      const projectId = localStorageHelper.getItem<number>('projectId')
      if (!user || !user.groups || user.groups.length === 0 || !projectId) {
        return false
      }
      if (isSuperAdmin() || isProjectAdmin()) return true
      if (
        groupCode == SYSTEM_SCAN_CODE ||
        groupCode == SYSTEM_INFORMATION_CODE
      ) {
        return user.groups.some(
          (group) =>
            group.code.endsWith(groupCode) &&
            !group.code.includes('VERIFICATION') &&
            group.tag === SYSTEM_TAG &&
            group.project &&
            get(group, 'project.id', -1) === projectId
        )
      } else {
        return user.groups.some(
          (group) =>
            group.code.endsWith(groupCode) &&
            group.tag === SYSTEM_TAG &&
            group.project &&
            get(group, 'project.id', -1) === projectId
        )
      }
    },
    [isSuperAdmin, user]
  )

  const menuItems: MenuItem[] = useMemo(
    () => [
      {
        key: 'dashboard',
        label: 'Bảng điều khiển',
        icon: '/images/space_dashboard.svg',
        subItems: [],
        class: '',
        isAllowed: true
      },
      {
        key: 'project',
        label: 'Danh sách dự án',
        icon: '/images/folder_managed.svg',
        subItems: [],
        class: '',
        isAllowed: true
      },
      {
        key: 'report',
        label: 'Báo cáo chung',
        icon: '/images/space_dashboard.svg',
        subItems: [],
        class: '',
        isAllowed: isGroupAllowed(SYSTEM_GUEST_CODE) || isSuperAdmin()
      },
      {
        key: 'scan',
        label: 'Quản lý tài liệu scan',
        icon: '/images/document_scanner.svg',
        subItems: [
          {
            key: 'scan/scan-file',
            label: 'Scan tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_FILES)
          },
          {
            key: 'scan/file-list',
            label: 'Danh sách tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_LIST)
          },
          {
            key: 'scan/scan-history',
            label: 'Lịch sử tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_HISTORY)
          },
          {
            key: 'scan/report',
            label: 'Báo cáo Scan tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_REPORT)
          },
          {
            key: 'scan/scan-adjust',
            label: 'Hiệu chỉnh tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_ADJUST)
          },
          {
            key: 'scan/scan-adjust-report',
            label: 'Báo cáo hiệu chỉnh tài liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SCAN_ADJUST_REPORT)
          }
        ],
        class: '',
        isAllowed:
          isGroupAllowed(SYSTEM_SCAN_CODE) ||
          isGroupAllowed(SYSTEM_SCAN_ADJUST_CODE) ||
          isGroupAllowed(SYSTEM_GUEST_CODE)
      },
      {
        key: 'verification-management',
        label: 'Quản lý kiểm duyệt',
        icon: '/images/multiple-line.svg',
        subItems: [
          {
            key: 'verification/verify-scan',
            label: 'Kiểm duyệt tài liệu scan',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_SCAN)
          },
          {
            key: 'verification/scan-history',
            label: 'Lịch sử kiểm duyệt scan',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_SCAN_HISTORY)
          },
          {
            key: 'verification/input-data',
            label: 'Kiểm duyệt tài liệu nhập',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_INFORMATION)
          },
          {
            key: 'verification/verify-input',
            label: 'Kiểm duyệt tài liệu đặc biệt',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SPECIAL_VERIFICATION_INFORMATION)
          },
          {
            key: 'verification/input-history',
            label: 'Lịch sử kiểm duyệt nhập liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_INFORMATION_HISTORY)
          },
          {
            key: 'verification/scan-report',
            label: 'Báo cáo kiểm duyệt scan',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_SCAN_REPORT)
          },
          {
            key: 'verification/input-report',
            label: 'Báo cáo kiểm duyệt nhập liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.VERIFICATION_INFORMATION_REPORT)
          }
        ],
        class: '',
        isAllowed:
          isGroupAllowed(SYSTEM_INFORMATION_CHECK_CODE) ||
          isGroupAllowed(SYSTEM_SCAN_CHECK_CODE) ||
          isGroupAllowed(SYSTEM_GUEST_CODE)
      },
      {
        key: 'data-input-management',
        label: 'Quản lý nhập liệu',
        icon: '/images/multiple-line.svg',
        subItems: [
          {
            key: 'data-input-management/input-file',
            label: 'Nhập liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.INPUT_INFORMATION)
          },
          {
            key: 'data-input-management/special-input',
            label: 'Nhập liệu đặc biệt',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.SPECIAL_INPUT_INFORMATION)
          },
          {
            key: 'data-input-management/file-list',
            label: 'Danh sách tài liệu nhập',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.INPUT_LIST)
          },
          {
            key: 'data-input-management/history',
            label: 'Lịch sử nhập liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.INPUT_HISTORY)
          },
          {
            key: 'data-input-management/report',
            label: 'Báo cáo nhập liệu',
            class: '',
            isAllowed: isRoleAllowed(ROLE_CODE.INPUT_REPORT)
          }
        ],
        class: '',
        isAllowed:
          isGroupAllowed(SYSTEM_INFORMATION_CODE) ||
          isGroupAllowed(SYSTEM_GUEST_CODE)
      }
    ],
    [isGroupAllowed, isRoleAllowed, isSuperAdmin]
  )

  const handleItemClick = (itemKey: string) => {
    setSelectedItem(itemKey)
    router.push(`/${itemKey}`)
  }

  const handleLogout = () => {
    clear()
    router.push(APP_URL.LOGIN)
    showSuccess('Thành công', 'Đăng xuất thành công')
  }

  const handleUserInformation = () => {
    router.push(APP_URL.USER_INFORMATION)
  }

  const actions = [
    {
      icon: <User2Icon size={20} color="black" />,
      label: 'Thông tin người dùng',
      onClick: handleUserInformation,
      className: 'w-[209] h-10 text-black'
    },
    {
      icon: <LogOut size={20} color="#D93E2D" />,
      label: 'Đăng xuất',
      onClick: handleLogout,
      className: 'text-[#D93E2D] w-[209] h-10 hover:bg-red-50'
    }
  ]

  useEffect(() => {
    setIsClient(true)
  }, [])

  return (
    isClient && (
      <div className="h-[calc(100%-48px)] flex flex-col">
        <div className="grow overflow-y-auto">
          <div className="flex items-center gap-3 p-3">
            <div className="bg-blue-50 min-w-[36px] w-[36px] h-[36px] flex items-center justify-center text-white">
              {get(currentProject, 'name[0]', 'P')}
            </div>
            <div className="text-md text-gray-0 font-medium text-start grow">
              {currentProject?.name}
            </div>
          </div>
          <Divider className="bg-gray-80" />
          <ul className="menu py-3">
            {menuItems
              .filter((menuItem) => menuItem.isAllowed)
              .map((menuItem) => (
                <li
                  key={menuItem.key}
                  onClick={() =>
                    menuItem.subItems.length === 0 &&
                    handleItemClick(menuItem.key)
                  }
                  className={classNames(
                    pathname === '/' + menuItem.key && 'bg-blue-50 rounded-md',
                    menuItem.class
                  )}
                >
                  {menuItem.subItems.length > 0 ? (
                    <details open>
                      <summary className="font-semibold flex items-center justify-between px-3 text-gray-0">
                        <div className="flex gap-2 items-center text-gray-0">
                          <img src={menuItem.icon} alt="" />
                          <div>{menuItem.label}</div>
                        </div>
                      </summary>
                      <ul className="text-gray-40">
                        {menuItem.subItems
                          .filter((item) => item.isAllowed)
                          .map((subItem) => (
                            <li
                              key={subItem.key}
                              className={classNames(
                                pathname === '/' + subItem.key &&
                                  'bg-blue-50 rounded-md text-gray-10',
                                subItem.class
                              )}
                              onClick={() => handleItemClick(subItem.key)}
                            >
                              <a>{subItem.label}</a>
                            </li>
                          ))}
                      </ul>
                    </details>
                  ) : (
                    <div className="flex items-center px-3 gap-2 text-gray-0">
                      <img src={menuItem.icon} alt="" />
                      <summary className="font-semibold">
                        {menuItem.label}
                      </summary>
                    </div>
                  )}
                </li>
              ))}
          </ul>
        </div>
        <Divider className="bg-gray-80" />
        {/* <Bell size={20} /> */}
        <Dropdown
          data={actions}
          hoverHighlight={false}
          className="!dropdown-top !dropdown-content"
        >
          <div className="flex gap-x-5 items-center p-4">
            <div className="flex items-center gap-3 w-full">
              <div className="bg-blue-50 min-w-[36px] w-[36px] h-[36px] flex items-center justify-center text-white">
                Aa
              </div>
              <div>
                <div className="text-md text-gray-0 font-medium text-start grow">
                  {get(user, 'username')}
                </div>
                <div className="text-md text-gray-30 font-medium text-start grow">
                  {get(user, 'email')}
                </div>
              </div>
            </div>
            <ChevronUp size={20} color="white" />
          </div>
        </Dropdown>
      </div>
    )
  )
}
