import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '@/services/api'

const AdminContext = createContext(undefined)

function computeStats(orders) {
  const revenue = orders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + (o.total ?? o.totalAmount ?? 0), 0)
  const activeOrders = orders.filter((o) => o.status !== 'cancelled').length
  const pendingCount = orders.filter((o) => o.status === 'pending' || o.status === 'processing').length
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length
  return { revenue, activeOrders, pendingCount, deliveredCount, totalOrders: orders.length }
}

export function AdminProvider({ children }) {
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true)
    try {
      const res = await api.get('/admin/orders', { params: { limit: 100 } })
      const data = res.data?.data
      const list = data?.orders ?? (Array.isArray(data) ? data : [])
      // Normalise shape: ensure each order has .total
      const normalised = list.map((o) => ({
        ...o,
        id: o._id ?? o.id,
        status: (o.status ?? '').toLowerCase(),
        customer: o.user?.name ?? o.shippingAddress?.fullName ?? 'Unknown',
        product: o.items?.[0]?.product?.name ?? o.items?.[0]?.name ?? '—',
        total: o.totalAmount ?? o.total ?? 0,
        date: o.createdAt?.slice(0, 10) ?? '',
      }))
      setOrders(normalised)
    } catch {
      setOrders([])
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const changeOrderStatus = useCallback(async (id, newStatus) => {
    try {
      const res = await api.patch(`/admin/orders/${id}/status`, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.id === id || o._id === id) ? { ...o, status: newStatus } : o))
      return res.data?.data?.order ?? null
    } catch (err) {
      throw err
    }
  }, [])

  const stats = computeStats(orders)

  return (
    <AdminContext.Provider value={{ orders, loadingOrders, fetchOrders, changeOrderStatus, stats }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}
