import { AttendanceRecordStatus, AttendanceTaskType } from '@/types/attendance'

export const attendanceStatusToLabel = (status: string): string => {
  switch (status) {
    case AttendanceRecordStatus.DONE:
      return 'Hoàn thành'
    case AttendanceRecordStatus.PENDING:
      return 'Chưa hoàn thành'
    default:
      throw new Error(`Unknown attendance status: ${status}`)
  }
}

export const attendanceTaskTypeToLabel = (type: string): string => {
  switch (type) {
    case AttendanceTaskType.CC:
      return 'Chấm công'
    case AttendanceTaskType.CCOT:
      return 'Chấm công OT'
    case AttendanceTaskType.NS:
      return 'Năng suất'
    case AttendanceTaskType.NSOT:
      return 'Năng suất OT'
    case AttendanceTaskType.CB:
      return 'Cơ bản'
    case AttendanceTaskType.CBOT:
      return 'Cơ bản OT'
    default:
      throw new Error(`Unknown attendance task type: ${type}`)
  }
}
