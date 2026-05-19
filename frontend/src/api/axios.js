import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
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
