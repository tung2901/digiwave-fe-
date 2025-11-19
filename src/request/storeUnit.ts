import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { FileStatus, ScanAdjustReport, ScanFileReport } from '@/types/file'
import { AssignType } from '@/types/storeUnit'
import { set } from 'lodash'
import {
  ASSIGN_USER_TIMEOUT,
  CLONE_FOLDER_TIMEOUT,
  COPY_OR_MOVE_FOLDER_TIMEOUT,
  DOWNLOAD_FOLDER_TIMEOUT,
  EXPORT_REPORT_TIME,
  EXTRACT_OCR_DATA_TIMEOUT,
  GET_REPORT_TIMEOUT,
  RENAME_FOLDER_TIMEOUT
} from '@/const/file'

export const getStoreUnits = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}${query ? '?' + query : ''}`
  )
  return response.data
}

export const getStoreUnitByPageSize = async (
  pageSize: string,
  query?: string
) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/file/${pageSize}${query ? '?' + query : ''}`
  )
  return response.data
}

export const getStoreUnit = async (id: number, query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/${id}${query ? '?' + query : ''}`
  )
  return response.data
}

export const createStoreUnit = async (body: any) => {
  const response = await fdAxios.post(API_URL.STORE_UNITS, body)
  return response.data
}

export const updateStoreUnit = async (id: number, body: any) => {
  const response = await fdAxios.put(`${API_URL.STORE_UNITS}/${id}`, {
    data: body
  })
  return response.data
}

export const changeStoreUnitName = async (id: number, name: string) => {
  const response = await fdAxios.post(`${API_URL.STORE_UNITS}/change-name`, {
    storeUnitId: id,
    name
  })
  return response.data
}

export const deleteStoreUnit = async (id: number, isFolder = false) => {
  const response = await fdAxios.delete(
    `${API_URL.STORE_UNITS}/${isFolder ? 'folder' : 'file'}/${id}`
  )
  return response.data
}

export const downloadFile = async (fileId: number) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/file/download/${fileId}`,
    {
      responseType: 'blob'
    }
  )
  return response.data
}

export const downloadFolder = async (folderId: number) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/folder/download/${folderId}`,
    {
      // responseType: 'blob',
      timeout: DOWNLOAD_FOLDER_TIMEOUT,
      headers: {
        Connection: 'keep-alive'
      }
    }
  )
  return response.data
}

export const uploadStoreUnit = async (
  formData: FormData,
  onUpdateProgress?: (progress: number) => void,
  isUploadFolder = false
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/${!isUploadFolder ? 'file' : 'folder'}/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress(progressEvent) {
        const progress = (progressEvent.loaded / progressEvent.total!) * 100
        onUpdateProgress?.(progress)
      }
    }
  )
  return response.data
}

export const reuploadFile = async (
  formData: FormData,
  onUpdateProgress?: (progress: number) => void
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/re-upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress(progressEvent) {
        const progress = (progressEvent.loaded / progressEvent.total!) * 100
        onUpdateProgress?.(progress)
      }
    }
  )
  return response.data
}

export const moveFile = async (fileId: number, toParentId: number) => {
  const response = await fdAxios.post(`${API_URL.STORE_UNITS}/file/move-file`, {
    fileId,
    folderId: toParentId
  })
  return response.data
}

export const copyFile = async (fileId: number, toParentId: number) => {
  const response = await fdAxios.post(`${API_URL.STORE_UNITS}/file/copy-file`, {
    fileId,
    folderId: toParentId
  })
  return response.data
}

export const moveFolder = async (folderId: number, toParentId: number) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/move-folder`,
    {
      folderId,
      toParentId
    },
    {
      timeout: COPY_OR_MOVE_FOLDER_TIMEOUT
    }
  )
  return response.data
}

export const copyFolder = async (folderId: number, toParentId: number) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/copy-folder`,
    {
      folderId,
      toParentId
    },
    {
      timeout: COPY_OR_MOVE_FOLDER_TIMEOUT
    }
  )
  return response.data
}

export const cloneFile = async (
  fileId: number,
  folderId: number,
  status: FileStatus
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/file/clone`,
    {
      fileId,
      folderId,
      cloneStatus: status
    },
    {
      timeout: CLONE_FOLDER_TIMEOUT
    }
  )
  return response.data
}

export const cloneFolder = async (
  folderId: number,
  toParentId: number,
  status: FileStatus
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/clone`,
    {
      folderId,
      toParentId,
      cloneStatus: status
    },
    {
      timeout: CLONE_FOLDER_TIMEOUT
    }
  )
  return response.data
}

export const getFileScanReport = async (query?: string) => {
  const response = await fdAxios.get<ScanFileReport>(
    `${API_URL.STORE_UNITS}/get-scan-report${query}`,
    { timeout: GET_REPORT_TIMEOUT }
  )
  return response.data
}

export const getScanAdjustReport = async (query?: string) => {
  const response = await fdAxios.get<ScanAdjustReport>(
    `${API_URL.STORE_UNITS}/get-scan-adjust-report${query}`,
    {
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const getFileInputReport = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/get-input-report${query}`,
    {
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const getScanReportByUser = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/scan-report-uploader?${query}`,
    {
      responseType: 'blob',
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const getUserReport = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/getUserReport${query ? '?' + query : ''}`,
    {
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const exportFileListExcel = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/export-excel${query ? '?' + query : ''}`,
    {
      responseType: 'blob',
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const exportHistoryListExcel = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/export-excel${query ? '?' + query : ''}`,
    {
      responseType: 'blob',
      timeout: GET_REPORT_TIMEOUT
    }
  )
  return response.data
}

export const exportDiaryReport = async (projectId: number) => {
  const query = `?projectId=${projectId}`
  const response = await fdAxios.get(
    `${API_URL.STORE_UNITS}/diary-report-excel${query}`,
    {
      responseType: 'blob',
      timeout: EXPORT_REPORT_TIME,
      timeoutErrorMessage: 'Lỗi: Thời gian xử lý quá lâu'
    }
  )
  return response.data
}

export const exportScanReport = async (body: {
  projectId: number
  projectName: string
  levelMap: any[]
}) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/scan-report-excel`,
    body,
    {
      responseType: 'blob',
      timeout: EXPORT_REPORT_TIME,
      timeoutErrorMessage: 'Lỗi: Thời gian xử lý quá lâu'
    }
  )
  return response.data
}

export const exportInputReport = async (body: {
  projectId: number
  projectName: string
  levelMap: any[]
}) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/input-report-excel`,
    body,
    {
      responseType: 'blob',
      timeout: EXPORT_REPORT_TIME,
      timeoutErrorMessage: 'Lỗi: Thời gian xử lý quá lâu'
    }
  )
  return response.data
}

export const assignFormFile = async (
  storeUnitId: number,
  formFileIds: number[]
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/assign-form-file`,
    {
      storeUnitId,
      formFileIds
    }
  )
  return response.data
}

export const assignUsers = async (
  type: AssignType,
  storeUnitId: number,
  userIds: number[]
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/assign-users`,
    {
      type,
      storeUnitId,
      userIds
    },
    {
      timeout: ASSIGN_USER_TIMEOUT
    }
  )
  return response.data
}

export const assignCheckerUsers = async (
  type: AssignType,
  storeUnitId: number,
  userIds: number[]
) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/assign-checker-users`,
    {
      type,
      storeUnitId,
      userIds
    },
    {
      timeout: ASSIGN_USER_TIMEOUT
    }
  )
  return response.data
}

export const renameSequentialFiles = async (storeUnitId: number) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/folder/rename-sequential-files`,
    {
      storeUnitId
    },
    {
      timeout: RENAME_FOLDER_TIMEOUT
    }
  )
  return response.data
}

export const extractOcrData = async (storeUnitId: number) => {
  const response = await fdAxios.post(
    `${API_URL.STORE_UNITS}/extract-ocr-data`,
    {
      fileId: storeUnitId
    },
    {
      timeout: EXTRACT_OCR_DATA_TIMEOUT
    }
  )
  return response.data  
}
