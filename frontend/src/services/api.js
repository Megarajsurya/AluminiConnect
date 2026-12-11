import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'alumniconnect_token'
export const USER_STORAGE_KEY = 'alumniconnect_user'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  timeout: 15000,
})

// Attach stored JWT token automatically before every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Handle expired or invalid JWT tokens globally on protected endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthEndpoint =
      requestUrl.includes('/users/login') || requestUrl.includes('/users/register')

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem(USER_STORAGE_KEY)
      window.dispatchEvent(new Event('auth:unauthorized'))
    }

    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.'
  }
  if (!error.response) {
    return 'Cannot reach the server. Please verify the backend is running.'
  }
  return fallback
}

export const authApi = {
  register: (payload) => api.post('/users/register', payload).then((res) => res.data),
  login: (payload) => api.post('/users/login', payload).then((res) => res.data),
}

export const userApi = {
  getProfile: () => api.get('/users/profile').then((res) => res.data),
  updateProfile: (payload) => api.patch('/users/profile', payload).then((res) => res.data),
  getStudentDashboard: () => api.get('/users/student-dashboard').then((res) => res.data),
  getAlumniDashboard: () => api.get('/users/alumni-dashboard').then((res) => res.data),
  getAlumniDirectory: (params = {}) =>
    api.get('/users/alumni', { params }).then((res) => res.data),
  getAlumniById: (alumniId) => api.get(`/users/alumni/${alumniId}`).then((res) => res.data),
}

export const slotApi = {
  getAvailableSlots: () => api.get('/slots').then((res) => res.data),
  createSlot: (payload) => api.post('/slots', payload).then((res) => res.data),
  getMySlots: () => api.get('/slots/my-slots').then((res) => res.data),
}

export const bookingApi = {
  createBooking: (payload) => api.post('/bookings', payload).then((res) => res.data),
  getMyBookings: () => api.get('/bookings/my-bookings').then((res) => res.data),
  getAlumniBookings: () => api.get('/bookings').then((res) => res.data),
  updateBookingStatus: (bookingId, status) =>
    api.patch(`/bookings/${bookingId}`, { status }).then((res) => res.data),
}

export default api
