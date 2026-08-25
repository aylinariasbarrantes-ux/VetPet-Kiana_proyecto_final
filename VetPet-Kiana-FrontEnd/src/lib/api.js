import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
export const IMAGES_URL = `${API_URL}/images`

export const api = axios.create({
  baseURL: API_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vetpet_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401 && !error.config?.url?.includes('/login')) {
      localStorage.removeItem('vetpet_token')
      localStorage.removeItem('vetpet_user')
      if (!window.location.pathname.startsWith('/ingresar')) {
        window.location.href = '/ingresar'
      }
    }
    return Promise.reject(error)
  }
)

/** Extrae un mensaje legible de un error de axios/zod del API. */
export function getApiErrorMessage(error, fallback = 'Ocurrió un error inesperado. Intenta de nuevo.') {
  const data = error?.response?.data
  if (!data) return error?.message || fallback
  if (Array.isArray(data.validationErrors) && data.validationErrors.length > 0) {
    return data.validationErrors.map((v) => v.message).join(' ')
  }
  return data.message || fallback
}

export function imageUrl(fileName) {
  if (!fileName) return null
  return `${IMAGES_URL}/download/${fileName}`
}
