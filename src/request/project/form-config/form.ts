import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import {
  CreateFormFileData,
  CreateFormFileBody,
  GetFormFieldsResponse,
  GetFormFilesResponse,
  UpdateFormFileData
} from '@/types/form'

export const getFormFiles = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FORM_FILES}${query ? '?' + query : ''}`
  )
  return response.data
}

export const getFormFields = async (query?: string) => {
  const response = await fdAxios.get<GetFormFieldsResponse>(
    `${API_URL.FORM_FIELDS}${query ? '?' + query : ''}`
  )
  return response.data
}

export const getFormFileConfigures = async (
  formFieldId: number,
  query?: string
) => {
  const response = await fdAxios.get(
    `${API_URL.FORM_FILECONFIGURES}/${formFieldId}${query ? '?' + query : ''}`
  )
  return response.data
}

export const createFormFile = async (data: any) => {
  const response = await fdAxios.post(`${API_URL.FORM_FILES}`, data)
  return response.data
}

export const updateFormFile = async (formFileId: number, data: any) => {
  const response = await fdAxios.put(
    `${API_URL.FORM_FILES}/${formFileId}`,
    data
  )
  return response.data
}

export const updateFormFileData = async (
  formFileDataId: number,
  body: UpdateFormFileData
) => {
  const response = await fdAxios.put(
    `${API_URL.FORM_FILE_DATAS}/${formFileDataId}`,
    body
  )
  return response.data
}

export const deleteFormFile = async (formFileId: number) => {
  const response = await fdAxios.delete(`${API_URL.FORM_FILES}/${formFileId}`)
  return response.data
}

export const createFormFileData = async (body: CreateFormFileData) => {
  const response = await fdAxios.post(`${API_URL.FORM_FILE_DATAS}`, body)
  return response.data
}

export const getFormFileData = async (formFileId: number, query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.FORM_FILE_DATAS}/${formFileId}${query ? '?' + query : ''}`
  )
  return response.data
}

export const downloadExcelFile = async (projectId: number) => {
  const response = await fdAxios.post(
    `${API_URL.FORM_FILES}/export-excel`,
    {
      projectId
    },
    {
      responseType: 'blob'
    }
  )
  return response.data
}
