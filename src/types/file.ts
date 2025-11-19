import { Path } from './folder'
import { FormConfigureData } from './form'
import { StoreUnit } from './storeUnit'
import { User } from './user'

export type FileType = {
  id: number
  name: string
  type: string
  path: string
  folder: Path | string
  uniqueName: string
  key: string
  isDeleted: boolean
  iv: string
  isCover: string
  status: FileStatus
  userVerification: User
  userInput: User
  userUpload: User
  scanError: ScanError
  inputDataError: InputError
  createdAt: string
  updatedAt: string
  formFileData: FormConfigureData
}

export enum LogType {
  FILE = 'FILE',
  FOLDER = 'FOLDER'
}

export type FileLog = {
  id: number
  name: string
  path: string
  action: string
  user: User
  time: string
  description: string
  folder: Path
  type: LogType | string
}

export type FileOrFolder = {
  id: number
  name: string
  isFolder: boolean
  file: FileType | Path
}

export type ScanError = {
  reasons: string[]
  description: string
}

export type VerificationScanFileBody = {
  fileId: number
  status: VerificationStatus
  description?: ScanError
  projectId: number
}

export type VerificationInputDataFileBody = {
  fileId: number
  status: VerificationStatus
  description?: InputError
  projectId: number
}

export type InputError = {
  selectedItems: string[]
  other: string
}

// export enum FileStatus {
//   SCAN = "SCAN",
//   VERIFICATION_SCAN = "VERIFICATION_SCAN",
//   INFORMATION = "INFORMATION",
//   VERIFICATION_INFORMATION = "VERIFICATION_INFORMATION",
//   DONE = "Done",

//   //TODO: Remove this later
//   SCAN_CHECK = "Scan-Check",
//   INFORMATION_CHECK = "Information-Check",
// }

export enum FileStatus {
  FAILED_VERIFICATION_SCAN = 'FAILED_VERIFICATION_SCAN',
  FAILED_VERIFICATION_INPUT_DATA = 'FAILED_VERIFICATION_INPUT_DATA',
  SCAN = 'SCAN', // Đã Scan
  PENDING_VERIFICATION_SCAN = 'PENDING_VERIFICATION_SCAN', // Đã chuyển duyệt Scan/ Đang đợi duyệt Scan
  VERIFICATION_SCAN = 'VERIFICATION_SCAN', // Đang duyệt Scan
  DONE_SCAN = 'DONE_SCAN', // Đã duyệt Scan
  INPUT_DATA = 'INPUT_DATA',
  PENDING_VERIFICATION_INPUT_DATA = 'PENDING_VERIFICATION_INPUT_DATA',
  VERIFICATION_INPUT_DATA = 'VERIFICATION_INPUT_DATA',
  DONE = 'DONE'
}

export enum ScanReportStatus {
  TOTAL_SCAN_FILE = 'TOTAL_SCAN_FILE',
  TOTAL_ADJUSTED_FILE = 'TOTAL_ADJUSTED_FILE',
  TOTAL_DONE_SCAN = 'TOTAL_DONE_SCAN',
  TOTAL_A4_DONE_SCAN = 'TOTAL_A4_DONE_SCAN',
  TOTAL_A4_FAIL_SCAN = 'TOTAL_A4_FAIL_SCAN'
}

export enum InputReportStatus {
  INPUTTED_FILES = 'INPUTTED_FILES',
  INPUTTED_PAGES = 'INPUTTED_PAGES',
  INPUTTED_FIELDS = 'INPUTTED_FIELDS',
  DONE_INPUTTED_FIELDS = 'DONE_INPUTTED_FIELDS'
}

export enum VerificationStatus {
  NOT_VERIFICATION = 'NOT_VERIFICATION',
  VERIFICATIONED = 'VERIFICATIONED',
  FAIL_VERIFICATION = 'FAIL_VERIFICATION'
}

export enum FileAction {
  //Scan actions
  CREATE_FOLDER = 'CREATE_FOLDER',
  DOWNLOAD_FOLDER = 'DOWNLOAD_FOLDER',
  UPLOAD_FOLDER = 'UPLOAD_FOLDER',
  DOWNLOAD_FILE = 'DOWNLOAD_FILE',
  UPLOAD_FILE = 'UPLOAD_FILE',
  CHANGE_FOLDER_NAME = 'CHANGE_FOLDER_NAME',
  CHANGE_FILE_NAME = 'CHANGE_FILE_NAME',
  MOVE_FOLDER = 'MOVE_FOLDER',
  MOVE_FILE = 'MOVE_FILE',
  COPY_FILE = 'COPY_FILE',
  COPY_FOLDER = 'COPY_FOLDER',
  DELETE_FILE = 'DELETE_FILE',
  DELETE_FOLDER = 'DELETE_FOLDER',
  SET_FILE_COVER = 'SET_FILE_COVER',
  MARK_FOR_SCAN_VERIFICATION = 'MARK_FOR_SCAN_VERIFICATION', // Chuyển duyệt Scan

  //Scan verification actions
  RECEIVE_SCAN_VERIFICATION = 'RECEIVE_SCAN_VERIFICATION', // Nhận file để duyệt Scan
  MARK_DONE_SCAN_VERIFICATION = 'MARK_DONE_SCAN_VERIFICATION', // Đánh dấu hoàn thành duyệt Scan
  MARK_FAIL_SCAN_VERIFICATION = 'MARK_SCAN_FAIL_VERIFICATION', // Đánh dấu file scan lỗi

  //Input actions
  RECEIVE_INPUT_DATA = 'RECEIVE_INPUT_DATA', // Nhận file để nhập liệu
  USER_INPUT_MARK_FILE_ERROR = 'USER_INPUT_MARK_FILE_ERROR', // Đánh dấu file nhập liệu lỗi
  MARK_FOR_INPUT_DATA_VERIFICATION = 'MARK_FOR_INPUT_DATA_VERIFICATION', // Chuyển duyệt Input Data

  //Input verification actions
  RECEIVE_INPUT_DATA_VERIFICATION = 'RECEIVE_INPUT_DATA_VERIFICATION', // Nhận file để duyệt Input Data
  MARK_DONE_INPUT_DATA_VERIFICATION = 'MARK_DONE_INPUT_DATA_VERIFICATION', // Đánh dấu hoàn thành duyệt Input Data
  MARK_FAIL_INPUT_DATA_VERIFICATION = 'MARK_FAIL_INPUT_DATA_VERIFICATION' // Đánh dấu file nhập liệu lỗi
}
export enum ScanFileStatus {
  SCAN = 'SCAN', // Đã Scan
  PENDING_VERIFICATION_SCAN = 'PENDING_VERIFICATION_SCAN', // Đã chuyển duyệt Scan/ Đang đợi duyệt Scan
  VERIFICATION_SCAN = 'VERIFICATION_SCAN', // Đang duyệt Scan
  DONE_SCAN = 'DONE_SCAN' // Đã duyệt Scan
}

export const ScanFileStatuses = [
  FileStatus.SCAN,
  FileStatus.PENDING_VERIFICATION_SCAN,
  FileStatus.VERIFICATION_SCAN,
  FileStatus.DONE_SCAN
]

export const ScanFileActions = [
  FileAction.CREATE_FOLDER,
  FileAction.DOWNLOAD_FOLDER,
  FileAction.UPLOAD_FOLDER,
  FileAction.DOWNLOAD_FILE,
  FileAction.UPLOAD_FILE,
  FileAction.CHANGE_FOLDER_NAME,
  FileAction.CHANGE_FILE_NAME,
  FileAction.MOVE_FOLDER,
  FileAction.MOVE_FILE,
  FileAction.COPY_FILE,
  FileAction.COPY_FOLDER,
  FileAction.DELETE_FILE,
  FileAction.DELETE_FOLDER,
  FileAction.SET_FILE_COVER,
  FileAction.MARK_FOR_SCAN_VERIFICATION
]

export const InputDataFileStatuses = [
  FileStatus.INPUT_DATA,
  FileStatus.PENDING_VERIFICATION_INPUT_DATA,
  FileStatus.VERIFICATION_INPUT_DATA,
  FileStatus.DONE
]
export enum PAGE_SIZE {
  A0 = 'A0',
  A1 = 'A1',
  A2 = 'A2',
  A3 = 'A3',
  A4 = 'A4',
  A5 = 'A5'
}
export const InputDataFileActions = [
  FileAction.RECEIVE_INPUT_DATA,
  FileAction.USER_INPUT_MARK_FILE_ERROR,
  FileAction.MARK_FOR_INPUT_DATA_VERIFICATION
]

export const VerifyScanFileActions = [
  FileAction.RECEIVE_SCAN_VERIFICATION,
  FileAction.MARK_DONE_SCAN_VERIFICATION,
  FileAction.MARK_FAIL_SCAN_VERIFICATION
]

export const VerifyInputDataFileActions = [
  FileAction.RECEIVE_INPUT_DATA_VERIFICATION,
  FileAction.MARK_DONE_INPUT_DATA_VERIFICATION,
  FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION
]

export type GetFileLogResponse = {
  data: FileLog[]
  meta: Meta
}

export type GetFilesResponse = {
  data: StoreUnit[]
  meta: Meta
}

export type ScanFileReport = {
  fileStatuses: Object
  filePageSizes: Object
  scanFilePageSizes: Object
  adjustedFilePageSizes: Object
}

export type ScanAdjustReport = {
  totalErrorFiles: number
  totalReuploadActions: number
  filePageSizes: Object
}

export type ReceiveVerificationFileBody = {
  type: FileStatus
  numberFiles: number
  numberCoverFiles: number
  projectId: number
}

export type ReceiveInputDataFileBody = {
  numberFiles: number
  numberCoverFiles: number
  projectId: number
}

export type ChangeVerificationInputDataFileBody = {
  fileId: number
}

export type ChangeVerificationScanFileBody = {
  fileId: number
}

export type ErrorReportInputDataFileBody = {
  fileId: number
  description: string
  projectId: number
}

export type ReceiveInputFileBody = {
  numberFiles: number
  numberCoverFiles: number
}

export enum LOG_TYPE {
  FILE = 'FILE',
  FOLDER = 'FOLDER'
}
