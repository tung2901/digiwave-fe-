import { FORM_FIELD_TYPE } from '@/const/formField'
import { FileAction, FileStatus, ScanReportStatus } from '@/types/file'
import { type ClassValue, clsx } from 'clsx'
import { get } from 'lodash'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function convertKeyScanToTitle(name: string) {
  switch (name) {
    case FileStatus.SCAN:
      return 'Đã scan'
    case FileStatus.DONE_SCAN:
      return 'Hoàn thành'
    case FileStatus.VERIFICATION_SCAN:
      return 'Đang scan lại'
    case FileStatus.PENDING_VERIFICATION_SCAN:
      return 'Đã chuyển duyệt'
    case FileStatus.FAILED_VERIFICATION_SCAN:
      return 'Kiểm duyệt thất bại'
    default:
      return 'Không xác định'
    case ScanReportStatus.TOTAL_ADJUSTED_FILE:
      return 'Đã được hiệu chỉnh'
    case ScanReportStatus.TOTAL_DONE_SCAN:
      return 'Kiểm duyệt thành công'
  }
}
export function convertKeyInputFileToTitle(name: string) {
  switch (name) {
    case FileStatus.INPUT_DATA:
      return 'Đang nhập'
    case FileStatus.PENDING_VERIFICATION_INPUT_DATA:
      return 'Đang chờ duyệt'
    case FileStatus.VERIFICATION_INPUT_DATA:
      return 'Nhập liệu được duyệt'
    case FileStatus.DONE:
      return 'Nhập liệu Thành Công'
    case FileStatus.DONE_SCAN:
      return 'Đợi nhận'
    case FileStatus.FAILED_VERIFICATION_INPUT_DATA:
      return 'Nhập liệu lỗi'
    default:
      return 'Không xác định'
  }
}
export function convertKeyInputFileDataLengthToTitle(name: string) {
  switch (name) {
    case 'SHORT_TEXT':
      return '< 15 ký tự'
    case 'LONG_TEXT':
      return 'n > 50 ký tự'
    case 'TEXT':
      return '15 < n < 50 ký tự'
    default:
      break
  }
}
export function convertKeyVerificationToTitle(name: string) {
  switch (name) {
    case FileAction.RECEIVE_SCAN_VERIFICATION:
      return 'Chờ duyệt'
    case FileAction.MARK_DONE_SCAN_VERIFICATION:
      return 'Đã chấp thuận'
    case FileAction.MARK_FAIL_SCAN_VERIFICATION:
      return 'Từ chối duyệt'
    case FileAction.RECEIVE_INPUT_DATA_VERIFICATION:
      return 'Chờ duyệt'
    case FileAction.MARK_DONE_INPUT_DATA_VERIFICATION:
      return 'Đã chấp thuận'
    case FileAction.MARK_FAIL_INPUT_DATA_VERIFICATION:
      return 'Từ chối duyệt'
    default:
      break
  }
}

export enum formFieldValueTypes {
  LONG_TEXT = 'LONG_TEXT', // > 50 characters
  TEXT = 'TEXT', // <= 15 - 50 characters
  SHORT_TEXT = 'SHORT_TEXT' // < 15 characters
}

export function truncateString(
  str: string,
  maxLength: number,
  keepStart: number,
  keepEnd: number
): string {
  if (str.length <= maxLength) {
    return str
  }
  const start = str.slice(0, keepStart)
  const end = str.slice(-keepEnd)
  return `${start}...${end}`
}

export type PaperType = 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6' | 'A7'

function paperToA4(paperType: PaperType, numberOfPapers: number): number {
  const paperSizes: { [key in PaperType]: number } = {
    A0: 16,
    A1: 8,
    A2: 4,
    A3: 2,
    A4: 1,
    A5: 1,
    A6: 1,
    A7: 1
  }

  const a4Equivalent = Math.round(paperSizes[paperType] * numberOfPapers)
  return a4Equivalent
}

export function totalA4Equivalent(mapping: Object): number {
  let totalA4 = 0

  for (const paperType in mapping) {
    const type = paperType as PaperType
    const numberOfPapers = get(mapping, `${type}`, 0)
    totalA4 += paperToA4(type, numberOfPapers)
  }
  return totalA4
}
