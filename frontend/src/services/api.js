import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

// Create axios instance — interceptors are managed by AuthContext
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,  // Send refresh-token cookie automatically
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
