import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const api = axios.create({
  baseURL: API_BASE_URL
})

const getCurrentUserId = () => {
  try {
    const rawUser = localStorage.getItem('gestion-intervention-user')
    if (!rawUser) {
      return null
    }

    const user = JSON.parse(rawUser)
    return user?.id || null
  } catch (error) {
    return null
  }
}

api.interceptors.request.use(config => {
  const token = localStorage.getItem('gestion-intervention-token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(response => {
  const currentUserId = getCurrentUserId()
  const requestUrl = response.config?.url || ''

  if (
    currentUserId &&
    typeof requestUrl === 'string' &&
    requestUrl.includes('/intervention') &&
    Array.isArray(response.data)
  ) {
    response.data = response.data.filter(intervention => {
      if (!intervention?.userId) {
        return false
      }

      return String(intervention.userId) === String(currentUserId)
    })
  }

  return response
})
