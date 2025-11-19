import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { CategoryAddBody, CategoryUpdateBody } from '@/types/category'

export const getCategories = async (query?: string) => {
  const response = await fdAxios.get(`${API_URL.CATEGORY}?${query}`)
  return response.data
}

export const updateCategory = async (
  id: number,
  body: { data: CategoryUpdateBody }
) => {
  const response = await fdAxios.put(`${API_URL.CATEGORY}/${id}`, body)
  return response.data
}

export const addCategory = async (body: { data: CategoryAddBody }) => {
  const response = await fdAxios.post(`${API_URL.CATEGORY}`, body)
  return response.data
}

export const deleteCategory = async (id: number) => {
  const response = await fdAxios.delete(`${API_URL.CATEGORY}/${id}`)
  return response.data
}
