import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/features/auth/services/auth.api'
import api from '@/services/api'

const AuthContext = createContext(undefined)

// In-memory token store (security: not accessible to XSS)
let memoryToken = null

export function getMemoryToken() {
  return memoryToken
}

export function setMemoryToken(token) {
  memoryToken = token
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const navigate = useNavigate()
  const refreshingRef = useRef(false)

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Ignore logout API errors
    } finally {
      memoryToken = null
      localStorage.removeItem('nx_token')
      localStorage.removeItem('nx_user')
      sessionStorage.removeItem('nx_token')
      sessionStorage.removeItem('nx_user')
      setUser(null)
      setIsAuthenticated(false)
      navigate('/login')
    }
  }, [navigate])

  // Set up axios interceptors — run ONCE only (empty deps).
  // Navigate is stored in a ref so it's always current without causing re-runs.
  const navigateRef = useRef(navigate)
  useEffect(() => { navigateRef.current = navigate }, [navigate])

  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use((config) => {
      const token = memoryToken || localStorage.getItem('nx_token') || sessionStorage.getItem('nx_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config
        // Never retry auth endpoints — prevents infinite 401 cascade
        const isAuthEndpoint = originalRequest.url?.includes('/auth/')
        if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
          if (refreshingRef.current) {
            return Promise.reject(error)
          }
          originalRequest._retry = true
          refreshingRef.current = true
          try {
            const data = await authApi.refreshToken()
            const newToken = data.accessToken || data.token
            memoryToken = newToken
            localStorage.setItem('nx_token', newToken)
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            refreshingRef.current = false
            return api(originalRequest)
          } catch {
            refreshingRef.current = false
            // Clear storage and state without calling the API
            memoryToken = null
            localStorage.removeItem('nx_token')
            localStorage.removeItem('nx_user')
            sessionStorage.removeItem('nx_token')
            sessionStorage.removeItem('nx_user')
            navigateRef.current('/login')
            return Promise.reject(error)
          }
        }
        return Promise.reject(error)
      }
    )

    return () => {
      api.interceptors.request.eject(requestInterceptor)
      api.interceptors.response.eject(responseInterceptor)
    }
  }, [])  // ← empty deps: interceptors are set up once, never torn down on re-renders

  // Restore session on mount
  useEffect(() => {
    const restore = async () => {
      const storedToken = localStorage.getItem('nx_token') || sessionStorage.getItem('nx_token')
      const storedUser = localStorage.getItem('nx_user') || sessionStorage.getItem('nx_user')
      if (storedToken && storedUser) {
        memoryToken = storedToken
        try {
          const data = await authApi.getMe()
          // getMe returns the user object directly after unwrapping envelope
          const userData = data?.user || data
          setUser(userData)
          setIsAuthenticated(true)
        } catch {
          memoryToken = null
          localStorage.removeItem('nx_token')
          localStorage.removeItem('nx_user')
          sessionStorage.removeItem('nx_token')
          sessionStorage.removeItem('nx_user')
        }
      }
      setIsLoading(false)
    }
    restore()
  }, [])

  const redirectByRole = useCallback((role) => {
    if (role === 'admin') navigate('/admin')
    else navigate('/shop')
  }, [navigate])

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials)
    const { accessToken, token: legacyToken, user: userData } = data
    const resolvedToken = accessToken || legacyToken
    memoryToken = resolvedToken
    // Always persist — token survives page refresh
    localStorage.setItem('nx_token', resolvedToken)
    localStorage.setItem('nx_user', JSON.stringify(userData))
    setUser(userData)
    setIsAuthenticated(true)
    redirectByRole(userData.role)
    return userData
  }, [redirectByRole])

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload)
    const { accessToken, token: legacyToken, user: userData } = data
    const resolvedToken = accessToken || legacyToken
    memoryToken = resolvedToken
    localStorage.setItem('nx_token', resolvedToken)
    localStorage.setItem('nx_user', JSON.stringify(userData))
    setUser(userData)
    setIsAuthenticated(true)
    redirectByRole(userData.role)
    return userData
  }, [redirectByRole])

  const persistUser = useCallback((userData) => {
    setUser(userData)
    setIsAuthenticated(true)
    localStorage.setItem('nx_user', JSON.stringify(userData))
    return userData
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const userData = await authApi.updateProfile(payload)
    return persistUser(userData)
  }, [persistUser])

  const uploadAvatar = useCallback(async (file) => {
    const data = await authApi.uploadAvatar(file)
    const userData = data.user || data
    return persistUser(userData)
  }, [persistUser])

  const refreshToken = useCallback(async () => {
    const data = await authApi.refreshToken()
    const newToken = data.accessToken || data.token
    memoryToken = newToken
    localStorage.setItem('nx_token', newToken)
    return newToken
  }, [])

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    uploadAvatar,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
