'use client'
import { APP_URL } from '@/const/appUrl'
import { useSnackBarStore } from '@/store/snackBarStore'
import { useUserStore } from '@/store/user/userStore'
import { ROLE_CODE } from '@/types/applicationRole'
import { localStorageHelper } from '@/util/local-storage'
import { get } from 'lodash'
import { useRouter } from 'next/navigation'
import React, { PropsWithChildren, useEffect, useState } from 'react'

type Props = {
  roleCode: string
}

export const RoleGuard = ({ roleCode, children }: PropsWithChildren<Props>) => {
  const [authenticated, setAuthenticated] = useState(false)
  const router = useRouter()
  const [isAuthenticated, isSuperAdmin, isProjectAdmin, isProjectGuest, user] =
    useUserStore((state) => [
      state.isAuthenticated,
      state.isSuperAdmin,
      state.isProjectAdmin,
      state.isProjectGuest,
      state.user
    ])

  const showError = useSnackBarStore((state) => state.error)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(APP_URL.LOGIN)
      // showError('Lỗi', ' Bạn không có quyền truy cập trang này')
      return
    }
    if (
      isAuthenticated() &&
      (!user || !user.groups || user.groups.length === 0)
    ) {
      router.push(APP_URL.DASHBOARD)
      showError('Lỗi', ' Bạn không có quyền truy cập trang này')
      return
    }

    //Check system admin roles
    if (
      (roleCode === ROLE_CODE.SYSTEM_ADMINISTRATION_GROUP ||
        roleCode === ROLE_CODE.SYSTEM_ADMINISTRATION_HISTORY ||
        roleCode === ROLE_CODE.SYSTEM_ADMINISTRATION_USER ||
        roleCode === ROLE_CODE.SYSTEM_CATEGORY_MANAGEMENT ||
        roleCode === ROLE_CODE.SYSTEM_FORM_MANAGEMENT) &&
      !isSuperAdmin()
    ) {
      router.push(APP_URL.DASHBOARD)
      showError('Lỗi', ' Bạn không phải là Admin hệ thống')
      return
    }

    if (isSuperAdmin()) {
      setAuthenticated(true)
      return
    }

    //Check project roles
    const projectId = localStorageHelper.getItem<number>('projectId')
    if (!projectId) {
      router.push(APP_URL.PROJECT)
      return
    }
    if (isProjectGuest() || isProjectAdmin()) {
      setAuthenticated(true)
      return
    }

    const hasRole = user!.groups.some(
      (group) =>
        get(group, 'project.id', -1) === projectId &&
        group.roles.some((role) => role.code === roleCode)
    )
    if (!hasRole) {
      router.push(APP_URL.DASHBOARD)
      showError('Lỗi', ' Bạn không có quyền truy cập trang này')
      return
    }

    setAuthenticated(true)
  }, [isAuthenticated, isSuperAdmin, roleCode, router, showError, user])

  return !authenticated ? null : children
}
