import { useUserStore } from '@/store/user/userStore'
import { convertCommonErrorMessage } from '@/util/error'
import Axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig
} from 'axios'
import { get, set } from 'lodash'

const baseUrl =
  process.env.NEXT_PUBLIC_BASE_API_URL || 'http://localhost:1337/api'

const axiosOptions = {
  baseURL: baseUrl,
  timeout: 60000 * 2, // 2 minutes
  headers: {
    'Content-Type': 'application/json'
  },
  maxContentLength: 1024 * 1024 * 1024, // 1GB limit
  maxBodyLength: 1024 * 1024 * 1024, // 1GB limit
}

const getCurrentAccessToken = async () => {
  let token = useUserStore.getState().jwt
  if (!token) {
    return null
  }
  return token
}

export const fdAxios = Axios.create(axiosOptions)

// request interceptor to add token to request headers
fdAxios.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getCurrentAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Add a response interceptor
fdAxios.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error: AxiosError) => {
    const axiosError = error as AxiosError
    let message = 'Lỗi không xác định'
    if (axiosError.response) {
      const errorMsg = get(
        axiosError,
        'response.data.error.message',
        'Unknown error'
      )
      const details = get(axiosError, 'response.data.error.details')
      // Request made and server responded with a status code
      // return `Axios Error: ${axiosError.response.status} - ${axiosError.response.statusText}`
      message = convertCommonErrorMessage(errorMsg, details)
    } else if (axiosError.request) {
      // The request was made but no response was received
      message = `Không nhận được phản hồi từ máy chủ`
    } else {
      // Something happened in setting up the request that triggered an Error
      message = `Đã có lỗi xảy ra với Axios: ${convertCommonErrorMessage(
        axiosError.message
      )}`
    }

    set(error, 'message', message)

    // If no response or message, return the original error
    return Promise.reject(error)
  }
)
