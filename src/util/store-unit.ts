import { FileStatus } from '@/types/file'
import { FolderStatus } from '@/types/folder'
import { StoreUnit } from '@/types/storeUnit'
import { get, set } from 'lodash'
import {
  assignRoleToField,
  assignRoleToInfoField,
  assignRoleToProperty
} from './user'
import { DEFAULT_SYSTEM_ROLES } from '@/const/system'
import { findNodeById } from './path'
import { useScanStore } from '@/store/scan/scanStore'

export const isCurrentChecker = (
  role: string,
  unit: StoreUnit,
  userId: number
) => {
  if (
    !role ||
    (role !== DEFAULT_SYSTEM_ROLES.SCAN_CHECK &&
      role !== DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK)
  )
    return false

  const origin = unit.isFolder
    ? unit
    : findNodeById(useScanStore.getState().tree!, unit.parent.id!)
  const userIds = get(origin, [`${assignRoleToField(role)}`], []).map(
    (user) => user.id
  )
  if (userIds.length === 0) return false
  const verificationData = get(unit, 'verificationData', {})
  const verificationInfo = get(origin, `${assignRoleToInfoField(role)}`, {})
  if (!verificationInfo) return false
  let checkerIndex = -1
  for (const key in verificationInfo) {
    if (verificationInfo[key].includes(userId)) {
      checkerIndex = parseInt(key)
      break
    }
  }
  if (checkerIndex === -1) return false
  const verificationPassed = get(
    verificationData,
    `${assignRoleToProperty(role)}`,
    0
  )
  return verificationPassed + 1 === checkerIndex
}

export const isActionsAllowed = (
  folder: StoreUnit,
  isAdmin: boolean,
  userId: number,
  role: string = DEFAULT_SYSTEM_ROLES.SCAN
) => {
  let isActionsAllowed = false
  const userIds = get(folder, [`${assignRoleToField(role)}`], []).map(
    (user) => user.id
  )

  if (!folder.isVirtual && (isAdmin || userIds.includes(userId))) {
    isActionsAllowed = true
  } else if (
    folder.isVirtual &&
    (get(folder, 'uploader.id') === userId || isAdmin)
  ) {
    // Only set isActionsAllowed if it should be included
    isActionsAllowed = true
  }
  return isActionsAllowed
}

export const isIncluded = (
  unit: StoreUnit,
  isAdmin: boolean,
  folderPaths: string[],
  userId: number,
  role: string = DEFAULT_SYSTEM_ROLES.SCAN,
  filterVirtual: boolean = false
) => {
  const origin = unit.isFolder
    ? unit
    : findNodeById(useScanStore.getState().tree!, unit.parent.id!)
  const userIds = get(origin, [`${assignRoleToField(role)}`], []).map(
    (user) => user.id
  )

  //Folder
  if (unit.isFolder) {
    if (role === DEFAULT_SYSTEM_ROLES.ADMIN_ADJUST) {
      return folderPaths.some((path) => path.startsWith(unit.path))
    }
    return (
      !unit.isVirtual ||
      (unit.isVirtual &&
        (folderPaths.some((path) => path.startsWith(unit.path)) ||
          get(unit, 'uploader.id') === userId ||
          userIds.includes(userId)))
    )
  }
  //File
  else {
    if (role === DEFAULT_SYSTEM_ROLES.ADMIN_ADJUST) {
      return unit.isVirtual
    }

    if (role === DEFAULT_SYSTEM_ROLES.SCAN) {
      // if (get(unit, 'uploader.id') === userId) return true
      if (isAdmin) return !filterVirtual || (filterVirtual && !unit.isVirtual)
      return filterFileByRole(unit, role)
    }
    if (!unit.isVirtual) {
      if (
        role === DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK ||
        role === DEFAULT_SYSTEM_ROLES.SCAN_CHECK
      ) {
        if (isAdmin) return filterFileByRole(unit, role)
        return (
          isCurrentChecker(role, unit, userId) && filterFileByRole(unit, role)
        )
      }
      if (isAdmin) return true
      return userIds.includes(userId) && filterFileByRole(unit, role)
    }
    return false
  }
}

export const mapFolderChilren = (
  origin: StoreUnit,
  folderPaths: string[],
  userId: number,
  isAdmin = false,
  role: string = DEFAULT_SYSTEM_ROLES.SCAN,
  filterVirtual = false
) => {
  const children = get(origin, 'children', [])
  const filteredChildren = children.reduce((acc, child) => {
    // Determine if the child should be included
    const shouldInclude = isIncluded(
      child,
      isAdmin,
      folderPaths,
      userId,
      role,
      filterVirtual
    )
    if (shouldInclude) {
      // Push the transformed child to the accumulator
      acc.push({
        ...child,
        isActionsAllowed: isActionsAllowed(child, isAdmin, userId, role)
      })
    }
    return acc
  }, [] as StoreUnit[])

  const mappedFolder = {
    ...origin,
    isActionsAllowed: isActionsAllowed(origin, isAdmin, userId, role),
    children: filteredChildren.map((child: StoreUnit) => {
      const hasChildren =
        child.isFolder &&
        child.children &&
        child.children.length > 0 &&
        child.children.some(
          (unit) =>
            unit.isFolder && isIncluded(unit, isAdmin, folderPaths, userId)
        )
      return {
        ...child,
        hasChildren,
        // status: get(child, 'children', []).some((item) => item.isFolder)
        //   ? origin.status
        //   : getFolderStatus(child),
        isChildrenFetched: false,
        children: child.children
          ? child.children.filter((child) => !child.isFolder)
          : []
      }
    })
  } as StoreUnit

  // if (mappedFolder.isFolder)
  //   set(mappedFolder, 'status', getFolderStatus(mappedFolder))

  return mappedFolder
}

export const getFolderStatus = (folder: StoreUnit) => {
  if (!folder.children || folder.children.length === 0)
    return FolderStatus.NORMAL
  if (
    folder.children.some((file) => {
      const currentFile = file.cloneTo ?? file
      if (currentFile.scanError || currentFile.inputDataError) return true
      return false
    })
  )
    return FolderStatus.ERROR
  else if (
    folder.children.some((file) => {
      const currentFile = file.cloneTo ?? file
      if (
        currentFile.status === FileStatus.PENDING_VERIFICATION_SCAN ||
        currentFile.status === FileStatus.PENDING_VERIFICATION_INPUT_DATA ||
        currentFile.status === FileStatus.VERIFICATION_SCAN ||
        currentFile.status === FileStatus.VERIFICATION_INPUT_DATA ||
        currentFile.status === FileStatus.DONE_SCAN
      )
        return true
      return false
    })
  )
    return FolderStatus.WARNING
  else if (
    folder.children.every((file) => {
      const currentFile = file.cloneTo ?? file
      return currentFile.status === FileStatus.DONE
    })
  )
    return FolderStatus.SUCCESS

  return FolderStatus.NORMAL
}

export const filterFileByRole = (unit: StoreUnit, role: string) => {
  if (unit.isFolder) return false
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.SCAN:
      return unit.status === FileStatus.SCAN
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
      return (
        (unit.status === FileStatus.PENDING_VERIFICATION_SCAN ||
          unit.status === FileStatus.VERIFICATION_SCAN) &&
        !unit.scanError
      )
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
      return (
        unit.status === FileStatus.INPUT_DATA ||
        unit.status === FileStatus.DONE_SCAN
      )
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
      return (
        unit.status === FileStatus.PENDING_VERIFICATION_INPUT_DATA ||
        unit.status === FileStatus.VERIFICATION_INPUT_DATA
      )
  }
}
