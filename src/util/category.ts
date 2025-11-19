import { CategoryType } from '@/types/category'

export const categoryTypeToLabel = (type: string) => {
  switch (type) {
    case CategoryType.ACTIVITY_FIELD:
      return 'Lĩnh vực hoạt động'
    case CategoryType.ARCHIVE_TYPE:
      return 'Loại phông'
    case CategoryType.AREA_LEVEL:
      return 'Cấp địa bàn'
    case CategoryType.CONFIDENTIAL_LEVEL:
      return 'Mức độ mật'
    case CategoryType.COPY_TYPE:
      return 'Loại bản'
    case CategoryType.DATA_CARRIER:
      return 'Vật mang tin'
    case CategoryType.DEPARTMENT:
      return 'Đơn vị / Phòng ban'
    case CategoryType.EXTRACTION_GROUP:
      return 'Nhóm khai thác'
    case CategoryType.EXTRACTION_PURPOSE:
      return 'Mục đích khai thác'
    case CategoryType.FILE_TYPE:
      return 'Loại hồ sơ'
    case CategoryType.FILE_TYPE_NAME:
      return 'Tên loại hồ sơ'
    case CategoryType.FILM_TYPE:
      return 'Loại Film'
    case CategoryType.GENDER:
      return 'Giới tính'
    case CategoryType.IMAGE_ACCURACY:
      return 'Độ chính xác ảnh'
    case CategoryType.IMAGE_TYPE:
      return 'Loại ảnh'
    case CategoryType.ISSUER:
      return 'Cơ quan ban hành'
    case CategoryType.LANGUAGE:
      return 'Ngôn ngữ'
    case CategoryType.MAIN_DOCUMENT:
      return 'Nhóm văn bản chủ yếu'
    case CategoryType.PHYSICAL_CONDITION:
      return 'Tình trạng vật lý'
    case CategoryType.POSITION:
      return 'Chức vụ'
    case CategoryType.RECORD_TYPE:
      return 'Loại ghi âm'
    case CategoryType.SIGNATORY:
      return 'Người ký'
    case CategoryType.SPECIAL_VALUE:
      return 'Giá trị đặc biệt'
    case CategoryType.RELIABILITY:
      return 'Mức độ tin cậy'
    case CategoryType.STORAGE_DURATION:
      return 'Thời hạn bảo quản'
    case CategoryType.SUBMITTER:
      return 'Đơn vị nộp lưu'
    case CategoryType.TAPE_TYPE:
      return 'Loại băng đĩa'
  }
}
