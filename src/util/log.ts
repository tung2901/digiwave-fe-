import { SystemLogStatus } from '@/types/system'

export const systemLogStatusToLabel = (status: string): string => {
  switch (status) {
    case SystemLogStatus.FAIL:
      return 'Thất bại'
    case SystemLogStatus.SUCCESS:
      return 'Thành công'
    default:
      return 'Không xác định'
  }
}
