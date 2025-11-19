import {
  DEFAULT_SYSTEM_ROLES,
  SYSTEM_ADMIN_CODE,
  SYSTEM_GUEST_CODE,
  SYSTEM_INFORMATION_CHECK_CODE,
  SYSTEM_INFORMATION_CODE,
  SYSTEM_SCAN_ADJUST_CODE,
  SYSTEM_SCAN_CHECK_CODE,
  SYSTEM_SCAN_CODE,
  SYSTEM_SPECIAL_INFORMATION_CODE,
  SYSTEM_SPECIAL_VERIFICATION_INFORMATION,
  SYSTEM_SUPER_ADMIN_CODE
} from '@/const/system'
import {
  FileAction,
  FileStatus,
  FileType,
  VerificationStatus
} from '@/types/file'
import { StoreUnit } from '@/types/storeUnit'

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function fileStatusToLabel(status: string): string {
  switch (status) {
    case FileStatus.SCAN:
      return 'Đang scan'
    case FileStatus.VERIFICATION_SCAN:
      return 'Đang kiểm duyệt scan'
    case FileStatus.INPUT_DATA:
      return 'Đang nhập liệu'
    case FileStatus.VERIFICATION_INPUT_DATA:
      return 'Đợi duyệt nhập liệu'
    case FileStatus.DONE:
      return 'Hoàn thành'
    case FileStatus.PENDING_VERIFICATION_SCAN:
      return 'Đợi duyệt scan'
    case FileStatus.PENDING_VERIFICATION_INPUT_DATA:
      return 'Đợi duyệt nhập liệu'
    case FileStatus.DONE_SCAN:
      return 'Hoàn thành scan'

    // case FileStatus.INFORMATION_FAILED:
    //   return "Lỗi nhập liệu";
    // case FileStatus.SCAN_FAILED:
    //   return "Lỗi scan";
    // case FileStatus.SCAN_UNCHECKED:
    //   return "Lỗi scan";
    // case FileStatus.SCAN_CHECKED:
    //   return "Lỗi scan";
    // case FileStatus.SCAN_RESCAN:
    //   return "Lỗi scan";
    default:
      return 'Không xác định'
  }
}

export function fileActionToLabel(action: string): string {
  switch (action) {
    // case FileAction.DOWNLOAD:
    //   return 'Tải về'
    // case FileAction.UPLOAD:
    //   return 'Tải lên'
    // case FileAction.VERIFICATIONED:
    //   return 'Đã kiểm duyệt'
    // case FileAction.FAIL_VERIFICATION:
    //   return 'Kiểm duyệt thất bại'

    //Scan actions
    case FileAction.CHANGE_FILE_NAME:
      return 'Đổi tên file'
    case FileAction.CHANGE_FOLDER_NAME:
      return 'Đổi tên thư mục'
    case FileAction.DELETE_FILE:
      return 'Xóa file'
    case FileAction.DELETE_FOLDER:
      return 'Xóa thư mục'
    case FileAction.CREATE_FOLDER:
      return 'Tạo thư mục'
    case FileAction.DOWNLOAD_FOLDER:
      return 'Tải về thư mục'
    case FileAction.UPLOAD_FOLDER:
      return 'Tải lên thư mục'
    case FileAction.DOWNLOAD_FILE:
      return 'Tải về file'
    case FileAction.UPLOAD_FILE:
      return 'Tải lên file'
    case FileAction.MOVE_FILE:
      return 'Di chuyển file'
    case FileAction.MOVE_FOLDER:
      return 'Di chuyển thư mục'
    case FileAction.COPY_FILE:
      return 'Sao chép file'
    case FileAction.COPY_FOLDER:
      return 'Sao chép thư mục'
    case FileAction.SET_FILE_COVER:
      return 'Đặt ảnh bìa'
    case FileAction.MARK_FOR_SCAN_VERIFICATION:
      return 'Chuyển duyệt scan'

    //Scan verification actions
    case FileAction.RECEIVE_SCAN_VERIFICATION:
      return 'Nhận file scan để duyệt'
    case FileAction.MARK_DONE_SCAN_VERIFICATION:
      return 'Đánh dấu hoàn thành duyệt scan'
    case FileAction.MARK_FAIL_SCAN_VERIFICATION:
      return 'Đánh dấu file scan lỗi'

    //Input actions
    case FileAction.RECEIVE_INPUT_DATA:
      return 'Nhận file nhập liệu'
    case FileAction.USER_INPUT_MARK_FILE_ERROR:
      return 'Đánh dấu file nhập liệu lỗi'
    case FileAction.MARK_FOR_INPUT_DATA_VERIFICATION:
      return 'Chuyển duyệt nhập liệu'

    //Input verification actions
    case FileAction.RECEIVE_INPUT_DATA_VERIFICATION:
      return 'Nhận file nhập liệu để duyệt'
    case FileAction.MARK_DONE_INPUT_DATA_VERIFICATION:
      return 'Đánh dấu hoàn thành duyệt nhập liệu'
    case FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION:
      return 'Đánh dấu file nhập liệu lỗi'

    default:
      return 'Không xác định'
  }
}

export const fileActionToColor = (action: string): string => {
  let color = '#9DA9F6'
  switch (action) {
    case FileAction.MARK_FOR_SCAN_VERIFICATION:
    case FileAction.MARK_FOR_INPUT_DATA_VERIFICATION:
      color = '#FDF4D6'
      break
    case FileAction.MARK_DONE_SCAN_VERIFICATION:
    case FileAction.MARK_DONE_INPUT_DATA_VERIFICATION:
      color = '#53C278'
      break
    case FileAction.MARK_FAIL_SCAN_VERIFICATION:
    case FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION:
      color = '#FF5759'
      break
  }
  return color
}

export const fileStatusToColor = (status: string): string => {
  let color = '#9DA9F6'
  switch (status) {
    case FileStatus.PENDING_VERIFICATION_INPUT_DATA:
    case FileStatus.PENDING_VERIFICATION_SCAN:
    case FileStatus.VERIFICATION_SCAN:
    case FileStatus.VERIFICATION_INPUT_DATA:
    case FileStatus.DONE_SCAN:
      color = '#BEC16D'
      break
    case FileStatus.DONE:
      color = '#53C278'
      break
    // case VerificationStatus.FAILE_VERIFICATION:
    // case VerificationStatus.FAIL_VERIFICATION:
    //   color = '#FF5759'
    //   break
    // case VerificationStatus.NOT_VERIFICATION:
    //   color = '#FDF4D6'
    //   break
    // case VerificationStatus.VERIFICATIONED:
    //   color = 'green'
    //   break
    // case VerificationStatus.SCAN_RESCAN:
    //   color = "red";
    //   break;
  }
  return color
}

export const fileToColor = (file: StoreUnit) => {
  let currentFile = file
  if (file.cloneTo) {
    currentFile = file.cloneTo
  }
  if (currentFile.inputDataError || currentFile.scanError) {
    return '#FF5759'
  }
  return fileStatusToColor(currentFile.status)
}

export const fileStatusToTextColor = (status: string): string => {
  let color = 'white'
  switch (status) {
    case FileStatus.PENDING_VERIFICATION_INPUT_DATA:
    case FileStatus.PENDING_VERIFICATION_SCAN:
    case FileStatus.VERIFICATION_INPUT_DATA:
    case FileStatus.VERIFICATION_SCAN:
      color = 'black'
      break
  }
  return color
}

export const fileActionToTextColor = (action: string): string => {
  let color = 'white'
  switch (action) {
    case FileAction.MARK_FOR_SCAN_VERIFICATION:
    case FileAction.MARK_FOR_INPUT_DATA_VERIFICATION:
      color = 'black'
      break
  }
  return color
}

export const getFileName = (fileName: string): string => {
  const lastDotIndex = fileName.lastIndexOf('.')
  if (lastDotIndex === -1) {
    return fileName // No extension found
  } else {
    return fileName.substring(0, lastDotIndex)
  }
}

export const defaultRoleToGroupCode = (role: DEFAULT_SYSTEM_ROLES) => {
  switch (role) {
    case DEFAULT_SYSTEM_ROLES.SCAN:
      return SYSTEM_SCAN_CODE
    case DEFAULT_SYSTEM_ROLES.SCAN_CHECK:
      return SYSTEM_SCAN_CHECK_CODE
    case DEFAULT_SYSTEM_ROLES.INFORMATION:
      return SYSTEM_INFORMATION_CODE
    case DEFAULT_SYSTEM_ROLES.INFORMATION_CHECK:
      return SYSTEM_INFORMATION_CHECK_CODE
    case DEFAULT_SYSTEM_ROLES.SUPER_ADMIN:
      return SYSTEM_SUPER_ADMIN_CODE
    case DEFAULT_SYSTEM_ROLES.ADMIN:
      return SYSTEM_ADMIN_CODE
    case DEFAULT_SYSTEM_ROLES.GUEST:
      return SYSTEM_GUEST_CODE
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION:
      return SYSTEM_SPECIAL_INFORMATION_CODE
    case DEFAULT_SYSTEM_ROLES.SPECIAL_INFORMATION_CHECK:
      return SYSTEM_SPECIAL_VERIFICATION_INFORMATION
    case DEFAULT_SYSTEM_ROLES.SCAN_ADJUST:
      return SYSTEM_SCAN_ADJUST_CODE
    default:
      return ''
  }
}
