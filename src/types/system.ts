export type User = {
  id?: number
  avatar?: string
  account?: string
  name?: string
  email?: string
  phone?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

export type SystemLog = {
  id?: number
  username?: string
  action?: string
  ipAddress?: string
  status?: string
  createdAt?: string
  updatedAt?: string
}

export enum SystemStatus {
  ACTIVE = 'Active',
  LOCK = 'Lock'
}

export enum SystemLogStatus {
  FAIL = 'fail',
  SUCCESS = 'success'
}

export enum DEFAULT_PROJECT_CONFIGURATION {
  FOLDER_NAME = 'FOLDER_NAME',
  MAX_VERIFICATION_SCAN_FILE = 'MAX_VERIFICATION_SCAN_FILE',
  MAX_VERIFICATION_INFORMATION_FILE = 'MAX_VERIFICATION_INFORMATION_FILE',
  MAX_SCAN_FILES = 'MAX_SCAN_FILES',
  MAX_INFORMATION_FILES = 'MAX_INFORMATION_FILES'
}
