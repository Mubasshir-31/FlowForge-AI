import axios from 'axios'

export const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

if (import.meta.env.DEV) {
  console.log('API URL:', apiBaseUrl)
}

const api = axios.create({
  baseURL: apiBaseUrl,
})

// Attach the saved JWT token to every API request when it exists.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flowforge_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api
