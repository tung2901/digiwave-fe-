import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'

export const getSystemLogs = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.SYSTEM_LOGS}?${query}`)
  return response.data
}
