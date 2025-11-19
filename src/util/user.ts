import {
  DEFAULT_SYSTEM_ROLES,
  SYSTEM_ADMIN_CODE,
  SYSTEM_INFORMATION_CHECK_CODE,
  SYSTEM_INFORMATION_CODE,
  SYSTEM_MODULES,
  SYSTEM_SCAN_CHECK_CODE,
  SYSTEM_SCAN_CODE
} from '@/const/system'

export const fromImportUserToGroupCode = (group: string) => {
  switch (group) {
    case 'ADMIN':
      return SYSTEM_ADMIN_CODE
    case 'NHAPLIEU':
      return SYSTEM_INFORMATION_CODE
    case 'KIEMTRA_NHAPLIEU':
      return SYSTEM_INFORMATION_CHECK_CODE
    case 'SCAN':
      return SYSTEM_SCAN_CODE
    case 'KIEMTRA_SCAN':
      return SYSTEM_SCAN_CHECK_CODE
  }
}

export const assignRoleToTitle = (role: string) => {
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.SCAN:
      return 'Người scan'
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
      return 'Người kiểm duyệt scan'
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
      return 'Người nhập liệu đặc biệt'
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
      return 'Người kiểm duyệt nhập liệu đặc biệt'
    default:
      return 'Vai trò không xác định'
  }
}

export const assignRoleToField = (role: string) => {
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.ADMIN_ADJUST:
    case DEFAULT_SYSTEM_ROLES.SCAN:
      return 'scanners'
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
    case SYSTEM_MODULES.SCAN_CHECK:
      return 'scanCheckers'
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
    case SYSTEM_MODULES.SPECIAL_INFORMATION:
      return 'inputters'
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
    case SYSTEM_MODULES.SPECIAL_INFORMATION_CHECK:
      return 'inputCheckers'
    default:
      throw new Error('Vai trò không xác định')
  }
}

export const assignRoleToInfoField = (role: string) => {
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
    case SYSTEM_MODULES.SCAN_CHECK:
      return 'scanCheckerInfo'
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
    case SYSTEM_MODULES.SPECIAL_INFORMATION_CHECK:
      return 'inputCheckerInfo'
    default:
      throw new Error('Vai trò không xác định')
  }
}

export const assignRoleToProperty = (role: string) => {
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
      return 'verificationScanPassed'
    case DEFAULT_SYSTEM_ROLES.INFORMATION_CHECK:
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
      return 'verificationInputDataPassed'
    default:
      throw new Error('Vai trò không xác định')
  }
}
