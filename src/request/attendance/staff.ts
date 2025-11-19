import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'

export const getStaffs = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.ATTENDANCE_STAFFS}?${query}`)
  return response.data
}

export const createStaff = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_STAFFS, body)
  return response.data
}

export const updateStaff = async (id: number, body: any) => {
  const response = await fdAxios.put(`${API_URL.ATTENDANCE_STAFFS}/${id}`, body)
  return response.data
}
