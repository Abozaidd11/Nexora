import api from './api'

export const productService = {
  // ─── Admin CRUD ─────────────────────────────────────────────────────────────

  /** GET /api/admin/products — admin list (all statuses) */
  getAdminProducts: async (params = {}) => {
    const response = await api.get('/admin/products', { params })
    return response.data
  },

  /** POST /api/admin/products — create product */
  createProduct: async (data) => {
    const response = await api.post('/admin/products', data)
    return response.data
  },

  /** PUT /api/admin/products/:id — update product */
  updateProduct: async (id, data) => {
    const response = await api.put(`/admin/products/${id}`, data)
    return response.data
  },

  /** DELETE /api/admin/products/:id — delete product */
  deleteProduct: async (id) => {
    const response = await api.delete(`/admin/products/${id}`)
    return response.data
  },

  /** PATCH /api/admin/products/:id/toggle-status */
  toggleProductStatus: async (id) => {
    const response = await api.patch(`/admin/products/${id}/toggle-status`)
    return response.data
  },

  /** GET /api/categories — public endpoint for dropdown */
  getCategories: async () => {
    const response = await api.get('/categories')
    return response.data
  },

  // ─── Public reads ────────────────────────────────────────────────────────────

  /** GET /api/products/:id */
  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data
  },
}
