import api from '@/services/api'

// Backend wraps all responses as { success, message, data: { ... } }
// These helpers unwrap the inner data object
export const authApi = {
  login: async ({ email, password }) => {
    const res = await api.post('/auth/login', { email, password })
    return res.data.data  // { user, accessToken }
  },

  register: async ({ name, email, password }) => {
    const res = await api.post('/auth/register', { name, email, password, confirmPassword: password })
    return res.data.data  // { user, accessToken }
  },

  forgotPassword: async ({ email }) => {
    const res = await api.post('/auth/forgot-password', { email })
    return res.data
  },

  resetPassword: async ({ token, password }) => {
    const res = await api.post('/auth/reset-password', { token, password })
    return res.data
  },

  refreshToken: async () => {
    const res = await api.post('/auth/refresh')
    return res.data.data  // { accessToken }
  },

  logout: async () => {
    await api.post('/auth/logout')
  },

  getMe: async () => {
    const res = await api.get('/users/profile')
    return res.data.data  // { user } or user directly
  },
}
