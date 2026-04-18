import api from './client'

// ============ AUTH API ============

export const authAPI = {
  // Exchange Google token for JWT
  googleLogin: async (googleToken) => {
    const response = await api.post('/auth/google-login', { googleToken })
    return response.data
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },

  // Logout
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data
  },
}

// ============ PRODUCTS API ============

export const productsAPI = {
  // Get all products (paginated)
  getAll: async (params = {}) => {
    const response = await api.get('/products', { params })
    return response.data
  },

  // Get product by ID
  getById: async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  // Get featured products
  getFeatured: async () => {
    const response = await api.get('/products/featured')
    return response.data
  },

  // Search products
  search: async (query) => {
    const response = await api.get('/products/search', { params: { q: query } })
    return response.data
  },

  // Create product (Admin)
  create: async (productData) => {
    const response = await api.post('/products', productData)
    return response.data
  },

  // Update product (Admin)
  update: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData)
    return response.data
  },

  // Delete product (Admin)
  delete: async (id) => {
    const response = await api.delete(`/products/${id}`)
    return response.data
  },
}

// ============ CATEGORIES API ============

export const categoriesAPI = {
  getAll: async () => {
    const response = await api.get('/categories')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },

  getProducts: async (id) => {
    const response = await api.get(`/categories/${id}/products`)
    return response.data
  },

  create: async (data) => {
    const response = await api.post('/categories', data)
    return response.data
  },

  update: async (id, data) => {
    const response = await api.put(`/categories/${id}`, data)
    return response.data
  },

  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`)
    return response.data
  },
}

// ============ CART API ============

export const cartAPI = {
  // Get user's cart
  getCart: async () => {
    const response = await api.get('/cart')
    return response.data
  },

  // Add item to cart
  addItem: async (productId, quantity = 1) => {
    const response = await api.post('/cart/add', { productId, quantity })
    return response.data
  },

  // Update cart item quantity
  updateItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/${itemId}`, { quantity })
    return response.data
  },

  // Remove item from cart
  removeItem: async (itemId) => {
    const response = await api.delete(`/cart/${itemId}`)
    return response.data
  },

  // Clear cart
  clearCart: async () => {
    const response = await api.delete('/cart')
    return response.data
  },
}

// ============ ORDERS API ============

export const ordersAPI = {
  // Get user's orders
  getMyOrders: async () => {
    const response = await api.get('/orders')
    return response.data
  },

  // Get order by ID
  getById: async (id) => {
    const response = await api.get(`/orders/${id}`)
    return response.data
  },

  // Create order
  create: async (orderData) => {
    const response = await api.post('/orders', orderData)
    return response.data
  },

  // Get all orders (Admin)
  getAll: async () => {
    const response = await api.get('/orders/all')
    return response.data
  },

  // Update order status (Admin)
  updateStatus: async (id, status) => {
    const response = await api.put(`/orders/${id}/status`, { status })
    return response.data
  },
}

// ============ USERS API ============

export const usersAPI = {
  getAll: async () => {
    const response = await api.get('/users')
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  updateRole: async (id, role) => {
    const response = await api.put(`/users/${id}/role`, { role })
    return response.data
  },
}

// ============ ADMIN API ============

export const adminAPI = {
  getStats: async () => {
    const response = await api.get('/admin/stats')
    return response.data
  },

  getRecentOrders: async (count = 10) => {
    const response = await api.get('/admin/recent-orders', { params: { count } })
    return response.data
  },

  getRevenue: async (params = {}) => {
    const response = await api.get('/admin/analytics/revenue', { params })
    return response.data
  },
  getSalesTrends: async (params = {}) => {
    const response = await api.get('/admin/analytics/sales-trends', { params })
    return response.data
  },
  getTopProducts: async (params = {}) => {
    const response = await api.get('/admin/analytics/top-products', { params })
    return response.data
  },
}

export default api