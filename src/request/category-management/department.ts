import { add } from 'lodash'
import { fdAxios } from '@/config/axios.config'
import { API_URL } from '@/const/url'
import { UpdateData } from '@/types/updateData'
import axios from 'axios'
import { CategoryAddBody, CategoryUpdateBody } from '@/types/category'

// export const getDepartment = async p() => {
//     const response = await axios.get(
//       "http://localhost:1337/api/category-managements?filters[type]=department"
//     );
//     return response.data;
//   };

export const getDepartments = async (query?: string) => {
  const response = await fdAxios.get(
    `${API_URL.CATEGORY}?filters[type]=${query}`
  )
  return response.data
}

export const updateDepartment = async (
  id: string,
  data: CategoryUpdateBody
) => {
  const response = await fdAxios.put(`${API_URL.CATEGORY}/${id}`, data)
  return response.data
}

export const addDepartment = async (data: CategoryAddBody) => {
  const response = await fdAxios.post(`${API_URL.CATEGORY}`, data)
  return response.data
}

export const deleteDepartment = async (id: string) => {
  const response = await fdAxios.delete(`${API_URL.CATEGORY}/${id}`)
  return response.data
}
