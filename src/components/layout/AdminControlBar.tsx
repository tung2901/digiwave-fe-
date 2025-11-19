'use client'
import {
  Bell,
  CircleUserRound,
  ClipboardListIcon,
  DollarSignIcon,
  FolderCog2,
  List,
  LogOut,
  Menu
} from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useUserStore } from '@/store/user/userStore'
import { usePathname } from 'next/navigation'
import { APP_URL } from '@/const/appUrl'
import { SYSTEM_ADMIN_CODE, SYSTEM_NAME, SYSTEM_TAG } from '@/const/system'
import { Divider } from '../common/Divider'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuViewport
} from '../ui/navigation-menu'
import { localStorageHelper } from '@/util/local-storage'
import { ROLE_CODE } from '@/types/applicationRole'
import Link from 'next/link'
import classNames from 'classnames'
import { categoryTypeToLabel } from '@/util/category'
import { CategoryType } from '@/types/category'
import { Dropdown } from '../common/Dropdown'
import { NavigationMenuDropDown } from '../common/NavigationMenuDropDown'
import { get } from 'lodash'
import { useRouter } from '@/hooks/custom/useRouter'

export const AdminControlBar = () => {
  const [user, isSuperAdmin, isProjectAdmin, clear] = useUserStore((state) => [
    state.user,
    state.isSuperAdmin,
    state.isProjectAdmin,
    state.clear
  ])
  const pathname = usePathname()
  const router = useRouter()
  const [showProjectConfig, setShowProjectConfig] = useState(false)

  const isRoleAllowed = useCallback(
    (roleCode: string) => {
      if (!user || !user.groups || user.groups.length === 0) {
        return false
      }
      if (isSuperAdmin()) return true
      return user.groups.some(
        (group) =>
          group.roles && group.roles.some((role) => role.code === roleCode)
      )
    },
    [isSuperAdmin, user]
  )

  const isGroupAllowed = useCallback(
    (groupCode: string) => {
      const projectId = localStorageHelper.getItem<number>('projectId')
      if (isSuperAdmin()) return true
      if (!user || !user.groups || user.groups.length === 0 || !projectId) {
        return false
      }
      return user.groups.some(
        (group) =>
          group.code.endsWith(groupCode) &&
          group.tag === SYSTEM_TAG &&
          get(group, 'project.id', -1) === projectId
      )
    },
    [isSuperAdmin, user]
  )

  const projectOptions = [
    {
      path: '/project-configuration/parameters',
      label: 'Cấu hình thông số',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_CONFIGURATION)
    },
    {
      path: '/project-configuration/project-members',
      label: 'Nhân sự dự án',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_USER)
    },
    {
      path: '/project-configuration/assign-scan',
      label: 'Phân công scan tài liệu',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_SCAN)
    },
    {
      path: '/project-configuration/assign-scan-check',
      label: 'Phân công kiểm duyệt scan tài liệu',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_VERIFICATION_SCAN)
    },
    {
      path: '/project-configuration/assign-scan-adjust',
      label: 'Phân công hiệu chỉnh tài liệu',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_SCAN)
    },
    {
      path: '/project-configuration/assign-information',
      label: 'Phân công nhập liệu',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_INFORMATION)
    },
    {
      path: '/project-configuration/assign-information-check',
      label: 'Phân công kiểm duyệt nhập tài liệu',
      isAllowed: isRoleAllowed(
        ROLE_CODE.PROJECT_ASSIGN_VERIFICATION_INFORMATION
      )
    },
    {
      path: '/project-configuration/assign-admin',
      label: 'Phân công quản trị dự án',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_ADMIN)
    },
    {
      path: '/project-configuration/assign-guest',
      label: 'Phân quyền khách',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_ASSIGN_GUEST)
    },
    {
      path: '/project-configuration/category-config',
      label: 'Danh mục dự án',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_CATEGORY)
    },
    {
      path: '/project-configuration/form-config',
      label: 'Biểu mẫu nhập dự án',
      isAllowed: isRoleAllowed(ROLE_CODE.PROJECT_FORM)
    }
  ]

  const systemOptions = [
    {
      path: '/system-administration/user-administration',
      label: 'Quản trị người dùng',
      isAllowed: isSuperAdmin()
    },
    {
      path: '/system-administration/group-administration',
      label: 'Quản trị nhóm',
      isAllowed: isSuperAdmin()
    },
    {
      path: '/system-administration/system-history',
      label: 'Nhật ký hệ thống',
      isAllowed: isSuperAdmin()
    },
    {
      path: '/system-administration/form-config',
      label: 'Biểu mẫu chung',
      isAllowed: isSuperAdmin()
    }
  ]

  const attendanceOptions = [
    {
      path: '/attendance/task',
      label: 'Quản trị công việc',
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    },
    {
      path: '/attendance/staff',
      label: 'Quản trị nhân sự',
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    },
    {
      path: '/attendance/salary',
      label: 'Bảng lương',
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    },
    {
      path: '/attendance/check-attendance',
      label: 'Chấm công',
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    },
    {
      path: '/attendance/cost-info',
      label: 'Chi phí phát sinh',
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    }
  ]

  const categoryOptions = Object.values(CategoryType).map((category) => ({
    path: `/category-management/${category}`,
    label: categoryTypeToLabel(category) ?? 'Danh mục',
    isAllowed: isSuperAdmin()
  }))

  const menuOptions = [
    {
      value: 'projectOptions',
      label: 'Cấu hình dự án',
      title: 'Cấu hình dự án',
      icon: <FolderCog2 size={16} />,
      options: projectOptions,
      isAllowed: showProjectConfig && isGroupAllowed(SYSTEM_ADMIN_CODE)
    },
    {
      value: 'systemOptions',
      label: 'Cấu hình hệ thống',
      title: 'Cấu hình hệ thống',
      icon: <FolderCog2 size={16} />,
      options: systemOptions,
      isAllowed: isSuperAdmin()
    },
    {
      value: 'categoryOptions',
      label: 'Quản lý danh mục',
      title: 'Quản lý danh mục',
      icon: <FolderCog2 size={16} />,
      options: categoryOptions,
      isAllowed: isSuperAdmin()
    },
    {
      value: 'attendanceOptions',
      label: 'Quản lý chấm công',
      title: 'Quản lý chấm công',
      icon: <DollarSignIcon size={16} />,
      options: attendanceOptions,
      isAllowed: isSuperAdmin() || isProjectAdmin(false)
    }
  ]

  const adminMenu = (
    <NavigationMenu>
      <NavigationMenuList className="px-10">
        <NavigationMenuItem>
          <div onClick={() => router.push(APP_URL.PROJECT)}>
            <NavigationMenuLink>
              <div className="flex items-center gap-x-2 mr-4 hover:cursor-pointer">
                <ClipboardListIcon size={16} />
                <div className="text-sm">Danh sách dự án</div>
              </div>
            </NavigationMenuLink>
          </div>
        </NavigationMenuItem>
        <NavigationMenuDropDown options={menuOptions} />
        {/* {menuOptions.map(
          (menu) =>
            menu.isAllowed && (
              <NavigationMenuItem key={menu.title}>
                <NavigationMenuTrigger>
                  <div className="flex items-center gap-x-2">
                    {menu.icon}
                    <div className="text-sm">{menu.title}</div>
                  </div>
                </NavigationMenuTrigger>
                <NavigationMenuContent className="w-max">
                  <div className="flex flex-col flex-wrap h-max max-h-[680px] w-max justify-start">
                    {menu.options.map((option, index) => {
                      if (option.isAllowed) {
                        return (
                          <div
                            className="hover:bg-gray-20 w-[225px] px-4 py-3 border-r border-gray-20"
                            key={option.label}
                          >
                            <Link href={option.path} legacyBehavior passHref>
                              <NavigationMenuLink
                                className={classNames(
                                  'text-sm'
                                  // index !== projectOptions.length - 1 &&
                                  // 'border-r border-gray-20'
                                )}
                              >
                                {option.label}
                              </NavigationMenuLink>
                            </Link>
                          </div>
                        )
                      }
                    })}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            )
        )} */}
      </NavigationMenuList>
    </NavigationMenu>
  )

  useEffect(() => {
    if (pathname === APP_URL.PROJECT || pathname.includes(APP_URL.ATTENDANCE)) {
      setShowProjectConfig(false)
    } else {
      setShowProjectConfig(true)
    }
  }, [pathname])

  return (
    <div className="w-full !h-[50px] bg-blue-60 text-white flex justify-between items-center">
      <div className="flex gap-x-5 items-center w-full">
        {/* {isSuperAdmin() && <VerticalDivider className="h-7" />} */}
        {adminMenu}
      </div>
    </div>
  )
}
