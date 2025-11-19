import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { Path } from '@/types/folder'

type insertFolderBody = {
  parentId: number
  folderName: string
}

type renameFolderBody = {
  folderId: number
  name: string
}

type moveFolderBody = {
  fromParentId: number
  toParentId: number
  folderId: number
}

export const getPaths = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.FOLDERS}?${query}`)
  return response.data
}

export const getProjectTree = async (projectId: number) => {
  const response = await fdAxios.get<Path>(
    `${API_URL.FOLDERS}?filters[project]=${projectId}`
  )
  return response.data
}

export const insertFolder = async (body: insertFolderBody) => {
  const response = await fdAxios.post<Path>(`${API_URL.FOLDERS}`, body)
  return response.data
}

export const renameFolder = async (body: renameFolderBody) => {
  const response = await fdAxios.post<Path>(`${API_URL.FOLDERS}/rename`, body)
  return response.data
}

export const removeFolder = async (folderId: number) => {
  const response = await fdAxios.delete(`${API_URL.FOLDERS}/${folderId}`)
  return response.data
}

export const moveFolder = async (body: moveFolderBody, isCopy = false) => {
  const response = await fdAxios.post(
    `${API_URL.FOLDERS}/${isCopy ? 'copy' : 'move'}`,
    body
  )
  return response.data
}
