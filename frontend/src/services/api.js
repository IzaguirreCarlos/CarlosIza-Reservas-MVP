import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post('/api/v1/auth/token/refresh/', { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          window.location.href = '/login'
        }
      }
    }
    const errs = error.response?.data?.errors
    const hasFieldErrors = errs && typeof errs === 'object' && !errs.detail
    if (error.response?.status !== 401 && !hasFieldErrors) {
      const msg = errs?.detail || error.response?.data?.detail || 'Error inesperado'
      toast.error(msg)
    }
    return Promise.reject(error)
  },
)

export const authApi = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  profile: () => api.get('/auth/profile/'),
  updateProfile: (data) => {
    if (data instanceof FormData) {
      return api.patch('/auth/profile/', data, { headers: { 'Content-Type': undefined } })
    }
    return api.patch('/auth/profile/', data)
  },
  changePassword: (data) => api.put('/auth/profile/change-password/', data),
  users: (params) => api.get('/auth/users/', { params }),
  googleLogin: (token) => api.post('/auth/google/', { token }),
}

export const resourcesApi = {
  list: (params) => api.get('/resources/', { params }),
  get: (id) => api.get(`/resources/${id}/`),
  create: (data) => api.post('/resources/', data),
  update: (id, data) => api.patch(`/resources/${id}/`, data),
  delete: (id) => api.delete(`/resources/${id}/`),
  availability: (id, params) => api.get(`/resources/${id}/availability/`, { params }),
  setSchedules: (id, data) => api.post(`/resources/${id}/schedules/`, data),
  addBlockedDate: (id, data) => api.post(`/resources/${id}/blocked-dates/`, data),
  removeBlockedDate: (id, data) => api.delete(`/resources/${id}/blocked-dates/`, { data }),
}

export const bookingsApi = {
  list: (params) => api.get('/bookings/', { params }),
  get: (id) => api.get(`/bookings/${id}/`),
  create: (data) => api.post('/bookings/', data),
  cancel: (id, data) => api.post(`/bookings/${id}/cancel/`, data),
  calendar: (params) => api.get('/bookings/calendar/', { params }),
  stats: () => api.get('/bookings/stats/'),
}

export const notificationsApi = {
  list: (params) => api.get('/notifications/', { params }),
  unreadCount: () => api.get('/notifications/unread-count/'),
  markRead: (id) => api.patch(`/notifications/${id}/read/`),
  markAllRead: () => api.post('/notifications/mark-all-read/'),
}

export default api
