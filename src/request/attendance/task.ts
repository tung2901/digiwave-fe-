import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'

export const getTasks = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.ATTENDANCE_TASKS}?${query}`)
  return response.data
}

export const createTask = async (body: any) => {
  const response = await fdAxios.post(API_URL.ATTENDANCE_TASKS, body)
  return response.data
}

export const updateTask = async (id: number, body: any) => {
  const response = await fdAxios.put(`${API_URL.ATTENDANCE_TASKS}/${id}`, body)
  return response.data
}
