import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { ApplicationGroupsResponse } from '@/types/applicationGroup'

export const getGroupAdmins = async (query?: string) => {
  const response = await fdAxios.get<ApplicationGroupsResponse>(
    `${API_URL.APPLICATION_GROUPS}/?${query}`
  )
  return response.data
}

export const updateApplicationGroup = async (groupId: number, data: any) => {
  const response = await fdAxios.put(
    `${API_URL.APPLICATION_GROUPS}/${groupId}`,
    { data: data }
  )
  return response.data
}
