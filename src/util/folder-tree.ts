import { DEFAULT_SYSTEM_ROLES, SYSTEM_MODULES } from '@/const/system'
import { StoreUnit } from '@/types/storeUnit'
import { assignRoleToField } from './user'
import { localStorageHelper } from './local-storage'
import { PROJECT_ID_KEY } from '@/const/project'
import { FileStatus } from '@/types/file'
import { set } from 'lodash'

export const pathFiltersByModuleRole = (module: string, userId: number) => {
  const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1
  const defaultFilters = {
    project: {
      id: projectId
    },
    isFolder: true
  }
  switch (module) {
    default:
      return {
        ...defaultFilters,
        [`${assignRoleToField(module)}`]: {
          id: userId
        }
      }
  }
}

export const folderFiltersByModuleRole = (
  module: string,
  role: string,
  parentId: number,
  userId: number,
  paths: string[]
) => {
  const isAdmin = role === DEFAULT_SYSTEM_ROLES.ADMIN
  const isGuest = role === DEFAULT_SYSTEM_ROLES.GUEST
  const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1

  const defaultFilters = {
    isFolder: true,
    parent: {
      id: parentId
    },
    project: {
      id: projectId
    }
  }
  switch (module) {
    default:
    case SYSTEM_MODULES.SCAN:
      if (isAdmin || isGuest)
        return {
          ...defaultFilters,
          isVirtual: false
        }
      return {
        ...defaultFilters,
        $or: [
          {
            path: {
              $in: paths
            },
            isVirtual: false
          },
          {
            isVirtual: true,
            uploader: {
              id: userId
            }
          }
        ]
      }
  }
}

export const folderPopulateByModuleRole = (module: string, role: string) => {
  const isAdmin = role === DEFAULT_SYSTEM_ROLES.ADMIN
  const isGuest = role === DEFAULT_SYSTEM_ROLES.GUEST

  const populate: any = {
    uploader: {
      fields: ['id', 'username']
    },
    userInput: {
      fields: ['id', 'username']
    },
    parent: {
      fields: ['id']
    }
  }
  switch (module) {
    default:
    case SYSTEM_MODULES.SCAN:
      if (isAdmin || isGuest) {
        return {
          ...populate,
          assignFormFiles: {
            fields: ['id', 'name', 'code']
          },
          scanners: {
            fields: ['username', 'avatar'],
            populate: {
              avatar: {
                fields: ['url']
              }
            }
          },
          scanCheckers: {
            fields: ['username', 'avatar'],
            populate: {
              avatar: {
                fields: ['url']
              }
            }
          },
          inputters: {
            fields: ['username', 'avatar'],
            populate: {
              avatar: {
                fields: ['url']
              }
            }
          },
          inputCheckers: {
            fields: ['username', 'avatar'],
            populate: {
              avatar: {
                fields: ['url']
              }
            }
          }
        }
      }
      return populate
  }
}

export const fileFiltersByModuleRole = (
  module: string,
  role: string,
  parentId: number,
  userId: number,
  checkerNum?: number
) => {
  if (!parent) return
  const isAdmin = role === DEFAULT_SYSTEM_ROLES.ADMIN
  const isGuest = role === DEFAULT_SYSTEM_ROLES.GUEST

  const projectId = localStorageHelper.getItem<number>(PROJECT_ID_KEY) || 1

  const defaultFilters = {
    isFolder: false,
    parent: {
      id: parentId
    },
    project: {
      id: projectId
    }
  }
  switch (module) {
    default:
    case SYSTEM_MODULES.SCAN:
      if (isAdmin || isGuest)
        return {
          ...defaultFilters,
          isVirtual: false
        }
      return { ...defaultFilters, isVirtual: true, uploader: { id: userId } }
    case SYSTEM_MODULES.SCAN_CHECK:
      const filters = {
        ...defaultFilters,
        isVirtual: false,
        status: {
          $in: [
            FileStatus.VERIFICATION_SCAN,
            FileStatus.PENDING_VERIFICATION_SCAN
          ]
        },
        scanError: {
          $null: true
        }
      }
      if (isAdmin) return filters
      if (checkerNum && checkerNum > 1) {
        set(filters, 'verificationData', {
          $containsi: `\"verificationScanPassed\": ${checkerNum - 1}`
        })
      } else {
        set(filters, '$or', [
          {
            verificationData: {
              $null: true
            }
          },
          {
            verificationData: {
              $containsi: `\"verificationScanPassed\": 0`
            }
          }
        ])
      }
      return filters
    case SYSTEM_MODULES.SPECIAL_INFORMATION:
      return {
        ...defaultFilters,
        isVirtual: false,
        status: {
          $in: [FileStatus.DONE_SCAN, FileStatus.INPUT_DATA]
        }
      }
    case SYSTEM_MODULES.SPECIAL_INFORMATION_CHECK:
      const inputCheckerFilters = {
        ...defaultFilters,
        isVirtual: false,
        status: {
          $in: [
            FileStatus.PENDING_VERIFICATION_INPUT_DATA,
            FileStatus.VERIFICATION_INPUT_DATA
          ]
        },
        inputDataError: {
          $null: true
        }
      }
      if (isAdmin) return inputCheckerFilters
      if (checkerNum && checkerNum > 1) {
        set(inputCheckerFilters, 'verificationData', {
          $containsi: `\"verificationInputDataPassed\": ${checkerNum - 1}`
        })
      } else {
        set(inputCheckerFilters, '$or', [
          {
            verificationData: {
              $containsi: `\"verificationInputDataPassed\": 0`
            }
          }
        ])
      }
      return inputCheckerFilters
  }
}

export const defaultFilePopulate = {
  parent: {
    fields: ['id'],
    populate: {
      assignFormFiles: {
        fields: ['id', 'isCover', 'isIndex']
      }
    }
  },
  uploader: {
    fields: ['username']
  },
  userInput: {
    fields: ['username']
  }
}

export const isActionsAllowed = (
  folder: StoreUnit,
  module: string,
  role: string,
  paths?: string[]
) => {
  switch (module) {
    default:
      if (role === DEFAULT_SYSTEM_ROLES.ADMIN) return true
      if (!folder.isVirtual && !paths?.includes(folder.path)) return false
      return true

    case SYSTEM_MODULES.ADMIN_ADJUST:
      // return role === DEFAULT_SYSTEM_ROLES.ADMIN
      return true
  }
}
