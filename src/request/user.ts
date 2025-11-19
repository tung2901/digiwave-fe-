import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { LoginBody, LoginResponse } from '@/types/user'

export const login = async (body: LoginBody) => {
  const response = await fdAxios.post<LoginResponse>(API_URL.LOGIN, body)
  return response.data
}

export const getUsers = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.USER}${query ? '?' + query : ''}`
  )
  return response.data
}

export const countUsers = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.USER}/count${query ? '?' + query : ''}`
  )
  return response.data
}

export const getMyUserInfo = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.USER}/me${query ? `?${query}` : ''}`
  )
  return response.data
}

export const createUser = async (data: any) => {
  const response = await fdAxios.post(
    `${API_URL.USER}/create-application-user`,
    data
  )
  return response.data
}

export const updateUser = async (id: number, data: any) => {
  const response = await fdAxios.patch(
    `${API_URL.USER}/update-application-user`,
    { id, ...data }
  )
  return response.data
}

export const deleteUser = async (id: number) => {
  const response = await fdAxios.delete(
    `${API_URL.USER}/delete-application-user/${id}`
  )
  return response.data
}

export const changeUserPassword = async (
  id: number,
  newPassword: string,
  confirmPassword: string
) => {
  const response = await fdAxios.post(`${API_URL.USER}/change-password`, {
    id,
    newPassword,
    confirmNewPassword: confirmPassword
  })
  return response.data
}

export const uploadAvatar = async (formData: any) => {
  const response = await fdAxios.post(`${API_URL.UPLOAD}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}
