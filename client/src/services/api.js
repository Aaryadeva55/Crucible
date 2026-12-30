import axios from 'axios'
import { clearStoredSession, getStoredSession } from '../utils/token'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

let unauthorizedHandler = null

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
    }
  }
}

api.interceptors.request.use((config) => {
  const session = getStoredSession()
  if (session?.token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${session.token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const hadAuthHeader = Boolean(
      error.config?.headers?.Authorization || error.config?.headers?.authorization,
    )

    if (status === 401 && hadAuthHeader) {
      clearStoredSession()
      unauthorizedHandler?.(error)
    }

    return Promise.reject(error)
  },
)

export function normalizeApiError(error, fallbackMessage = 'An unexpected error occurred.') {
  if (!error) {
    return { status: null, message: fallbackMessage, data: null }
  }

  if (error.code === 'ECONNABORTED') {
    return {
      status: null,
      message: 'Request timed out. Please check your connection and try again.',
      data: null,
    }
  }

  if (!error.response) {
    return {
      status: null,
      message: 'Unable to reach the server. Make sure the backend API is running.',
      data: null,
    }
  }

  const { status, data } = error.response
  const serverMessage =
    data && typeof data === 'object' && typeof data.error === 'string' && data.error.trim()
      ? data.error
      : null

  if (serverMessage) {
    return { status, message: serverMessage, data }
  }

  if (status === 401) {
    return { status, message: 'Your session has expired. Please log in again.', data: data || null }
  }
  if (status === 403) {
    return { status, message: 'You do not have permission to perform this action.', data: data || null }
  }
  if (status === 404) {
    return { status, message: 'The requested resource was not found.', data: data || null }
  }
  if (status === 413) {
    return { status, message: 'Request payload is too large.', data: data || null }
  }
  if (status >= 500) {
    return { status, message: 'Server error. Please try again later.', data: data || null }
  }

  return { status, message: fallbackMessage, data: data || null }
}

export default api
