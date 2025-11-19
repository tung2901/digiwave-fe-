import axios, { AxiosError } from 'axios'
import { capitalize, get } from 'lodash'

export function handleError(error: any): string {
  try {
    // Check if the error is of type AxiosError
    if (axios.isAxiosError(error)) {
      // Axios error handling
      const axiosError = error as AxiosError
      if (axiosError.response) {
        const message = get(
          axiosError,
          'response.data.error.message',
          'Unknown error'
        )
        const details = get(axiosError, 'response.data.error.details')
        // Request made and server responded with a status code
        // return `Axios Error: ${axiosError.response.status} - ${axiosError.response.statusText}`
        return convertCommonErrorMessage(message, details)
      } else if (axiosError.request) {
        // The request was made but no response was received
        return `Không nhận được phản hồi từ máy chủ`
      } else {
        // Something happened in setting up the request that triggered an Error
        return `Đã có lỗi xảy ra với Axios: ${convertCommonErrorMessage(
          axiosError.message
        )}`
      }
    } else if (error instanceof Error) {
      // General JavaScript Error handling
      return `${convertCommonErrorMessage(error.message)}`
    } else if (typeof error === 'string') {
      // Handling if the error is a string
      return convertCommonErrorMessage(error)
    } else {
      // Handling other types of errors
      return 'Lỗi không xác định'
    }
  } catch (err) {
    // Catch any unexpected errors during error handling
    console.error('Error in handleError function:', err)
    return 'Lỗi không xác định'
  }
}

export const convertCommonErrorMessage = (
  errorMsg: string,
  details?: any,
  path?: string[]
): string => {
  if (details && Object.keys(details).length > 0) {
    const errors = get(details, 'errors', [])
    if (!errors || errors.length === 0) return 'Dữ liệu đã tồn tại'
    const errorMessengers = errors.map((error: any) => {
      const path = get(error, 'path')
      return convertCommonErrorMessage(error.message, undefined, path)
    })
    return errorMessengers.join(', ')
  }

  if (errorMsg.includes('This attribute must be unique')) {
    if (!path || path.length === 0) return 'Dữ liệu đã tồn tại'
    const pathString = path[0]
    return `${capitalize(convertCommonErrorPath(pathString))} đã tồn tại`
  }

  if (errorMsg.includes('Username already taken')) {
    return 'Tên tài khoản đã tồn tại'
  }
  if (errorMsg.includes('Email already taken')) {
    return 'Email đã tồn tại'
  }
  if (errorMsg.includes('File already existed in folder')) {
    return 'Tài liệu đã tồn tại trong thư mục'
  }
  if (
    errorMsg.includes('Folder already existed in folder') ||
    errorMsg.includes('Cannot move to the same folder')
  ) {
    return 'Thư mục đã tồn tại trong thư mục'
  }

  return 'Lỗi không xác định'
}

export const convertCommonErrorPath = (path: string) => {
  switch (path) {
    case 'email':
      return 'Email'
    case 'username':
      return 'Tên tài khoản'
    case 'name':
      return 'Tên'
    case 'code':
      return 'Mã'
    default:
      return 'Dữ liệu'
  }
}
