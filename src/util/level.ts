import { LEVEL_TYPE } from '@/types/level'

export const levelTypeToLabel = (level: string) => {
  switch (level) {
    case LEVEL_TYPE.DEPARTMENT:
      return 'Tên phòng ban'
    case LEVEL_TYPE.PROJECT_NAME:
      return 'Tên dự án'
    case LEVEL_TYPE.DOCUMENT_TYPE:
      return 'Tên loại tài liệu'
    case LEVEL_TYPE.RETENTION_PERIOD:
      return 'Thời hạn bảo quản'
    case LEVEL_TYPE.DOCUMENT_YEAR:
      return 'Năm của tài liệu'
    case LEVEL_TYPE.DOCUMENT_BOX:
      return 'Hộp tài liệu'
    case LEVEL_TYPE.DOCUMENT_FILE:
      return 'Hồ sơ tài liệu'
    case LEVEL_TYPE.OTHER:
    default:
      return 'Khác'
  }
}
