import { createStaff } from './staff'
import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'

export const getRecords = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.ATTENDANCE_RECORDS}?${query}`)
  return response.data
}

export const getRecord = async (id: number, query?: string) => {
  const response = await fdAxios.get(`${API_URL.ATTENDANCE_RECORDS}/${id}?${query}`)
  return response.data
}

export const createRecord = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_RECORDS, {
    data: body
  })
  return response.data
}

export const updateRecord = async (id: number, body: any) => {
  const response = await fdAxios.put(
    `${API_URL.ATTENDANCE_RECORDS}/${id}`,
    body
  )
  return response.data
}

export const getStaffRecords = async (query: string) => {
  const response = await fdAxios.get(
    `${API_URL.ATTENDANCE_STAFF_RECORDS}?${query}`
  )
  return response.data
}

export const createStaffRecord = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_STAFF_RECORDS, {
    data: body
  })
  return response.data
}

export const updateStaffRecord = async (id: number, body: any) => {
  const response = await fdAxios.put(
    `${API_URL.ATTENDANCE_STAFF_RECORDS}/${id}`,
    { data: body }
  )
  return response.data
}

export const createTaskRecord = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_TASK_RECORDS, {
    data: body
  })
  return response.data
}

export const fetchStaffRecord = async (id: number, query: string) => {
  const response = await fdAxios.get(
    `${API_URL.ATTENDANCE_STAFF_RECORDS}/${id}?${query}`
  )
  return response.data
}

export const updateTaskRecord = async (id: number, body: any) => {
  const response = await fdAxios.put(
    `${API_URL.ATTENDANCE_TASK_RECORDS}/${id}`,
    { data: body }
  )
  return response.data
}

export const removeTaskRecord = async (id: number) => {
  const response = await fdAxios.delete(
    `${API_URL.ATTENDANCE_TASK_RECORDS}/${id}`
  )
  return response.data
}

export const getSalaryRecords = async (query: string) => {
  const response = await fdAxios.get(
    `${API_URL.ATTENDANCE_RECORDS}/salary-report?${query}`
  )
  return response.data
}

export const exportSalaryReport = async (query: string) => {
  const response = await fdAxios.get(
    `${API_URL.ATTENDANCE_RECORDS}/salary-report-excel?${query}`,
    {
      responseType: 'blob'
    }
  )
  return response.data
}

export const getCosts = async (query: string) => {
  const response = await fdAxios.get(
    `${API_URL.ATTENDANCE_STAFF_COSTS}?${query}`
  )
  return response.data
}

export const createCost = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_STAFF_COSTS, {
    data: body
  })
  return response.data
}

export const updateCost = async (id: number, body: any) => {
  const response = await fdAxios.put(
    `${API_URL.ATTENDANCE_STAFF_COSTS}/${id}`,
    { data: body }
  )
  return response.data
}

export const removeCost = async (id: number) => {
  const response = await fdAxios.delete(
    `${API_URL.ATTENDANCE_STAFF_COSTS}/${id}`
  )
  return response.data
}
