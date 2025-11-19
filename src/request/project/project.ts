import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { GetProjectResponse, GetProjectsResponse } from '@/types/project'

export const getProjects = async (query?: string) => {
  const response = await fdAxios.get<GetProjectsResponse>(
    `${API_URL.PROJECTS}?${query}`
  )
  return response.data
}

export const getProject = async (projectId: number, query?: string) => {
  const response = await fdAxios.get<GetProjectResponse>(
    `${API_URL.PROJECTS}/${projectId}?${query}`
  )
  return response.data
}

export const createProject = async (data: any) => {
  const response = await fdAxios.post(`${API_URL.PROJECTS}`, data)
  return response.data
}

export const deleteProject = async (projectId: number) => {
  const response = await fdAxios.delete(`${API_URL.PROJECTS}/${projectId}`)
  return response.data
}

export const updateProject = async (projectId: number, data: any) => {
  const response = await fdAxios.put(`${API_URL.PROJECTS}/${projectId}`, {
    data: data
  })
  return response.data
}
