import { useState } from 'react'
import { Search, ChevronDown, RefreshCw, ChevronRight, X, Mail, MapPin, Package } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/shared/components/ui/Card'
import { Input } from '@/shared/components/ui/Input'
import { cn } from '@/shared/utils/cn'
import { useAdmin } from '../AdminContext'
import { toast } from 'react-hot-toast'


const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

const statusColors = {
  delivered: 'text-green-700 bg-green-50 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800',
  processing: 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800',
  shipped: 'text-blue-700 bg-blue-50 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  pending: 'text-muted-foreground bg-muted border-border',
  cancelled: 'text-red-700 bg-red-50 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800',
  confirmed: 'text-green-700 bg-green-50 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800',
}

function OrderDetailPanel({ order, onClose, onStatusChange, updatingOrderId }) {
  if (!order) return null
  const status = (order.status ?? 'pending').toLowerCase()
  const total = Number(order.total ?? order.totalAmount ?? 0)
  const items = Array.isArray(order.items) ? order.items : []
  const addr = order.shippingAddress ?? order.address ?? null
  const email = order.user?.email ?? order.email ?? null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative h-full w-full max-w-md overflow-y-auto border-l border-border/70 bg-card/95 p-6 shadow-2xl backdrop-blur-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">Order Details</h2>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{order.orderNumber ?? String(order.id ?? '').slice(-8).toUpperCase()}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Customer info */}
        <div className="bg-muted/50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer</p>
          <p className="text-sm font-semibold text-foreground">{order.customer ?? 'Unknown'}</p>
          {email && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail size={13} /> {email}
            </div>
          )}
        </div>

        {/* Shipping address */}
        {addr && (
          <div className="bg-muted/50 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Shipping Address</p>
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin size={13} className="mt-0.5 shrink-0" />
              <span>
                {[addr.fullName, addr.street ?? addr.address, addr.city, addr.country].filter(Boolean).join(', ')}
              </span>
            </div>
          </div>
        )}

        {/* Items */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Items</p>
          {items.map((item, i) => (
            <div key={i} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3">
              <div className="flex items-center gap-3">
                <Package size={14} className="text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">{item.name ?? item.productId}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity ?? 1} × ${Number(item.price ?? 0).toFixed(2)}</p>
                </div>
              </div>
              <p className="text-sm font-semibold text-foreground">${Number(item.subtotal ?? (item.price * item.quantity) ?? 0).toFixed(2)}</p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-semibold text-foreground">Total</span>
          <span className="text-lg font-bold text-foreground">${total.toFixed(2)}</span>
        </div>

        {/* Status change */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Update Status</p>
          <div className="relative inline-flex items-center w-full">
            <select
              value={status}
              onChange={(e) => onStatusChange(order.id ?? order._id, e.target.value)}
              disabled={updatingOrderId === (order.id ?? order._id)}
              className={cn(
                'w-full appearance-none text-sm font-semibold pl-4 pr-8 py-2.5 rounded-xl border cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-colors capitalize',
                updatingOrderId === (order.id ?? order._id) && 'opacity-60 cursor-not-allowed',
                statusColors[status] ?? statusColors.pending
              )}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s} className="text-foreground bg-background capitalize">
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 pointer-events-none opacity-60" />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">Date: {order.date ?? '—'}</p>
      </div>
    </div>
  )
}

export default function Orders() {
  const { orders, loadingOrders, fetchOrders, changeOrderStatus } = useAdmin()
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingOrderId, setUpdatingOrderId] = useState(null)

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase()
    const id = String(o.id ?? o._id ?? '').toLowerCase()
    const customer = String(o.customer ?? '').toLowerCase()
    const orderNum = String(o.orderNumber ?? '').toLowerCase()
    return id.includes(q) || customer.includes(q) || orderNum.includes(q)
  })

  const handleStatusChange = async (id, newStatus) => {
    const currentOrder = orders.find((o) => (o.id ?? o._id) === id)
    const previousStatus = currentOrder?.status

    if (!previousStatus || previousStatus === newStatus) return

    setUpdatingOrderId(id)

    // Optimistic update for open detail panel only
    setSelectedOrder((prev) => {
      if (!prev) return prev
      const prevId = prev.id ?? prev._id
      return prevId === id ? { ...prev, status: newStatus } : prev
    })

    try {
      await changeOrderStatus(id, newStatus)
      toast.success(`Order moved to ${newStatus}`)
    } catch (err) {
      setSelectedOrder((prev) => {
        if (!prev) return prev
        const prevId = prev.id ?? prev._id
        return prevId === id ? { ...prev, status: previousStatus } : prev
      })
      toast.error(err?.response?.data?.message || 'Failed to update status')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
            Orders
          </h1>
          <p className="text-sm text-muted-foreground">
            {loadingOrders ? 'Loading…' : `${orders.length} orders total`}
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="p-2 rounded-xl text-muted-foreground hover:bg-accent transition-colors"
          title="Refresh"
        >
          <RefreshCw size={16} className={loadingOrders ? 'animate-spin' : ''} />
        </button>
      </div>

      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by customer or order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loadingOrders ? (
            <div className="flex items-center justify-center h-32">
              <div className="h-6 w-6 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Order #', 'Customer', 'Date', 'Items', 'Total', 'Status', ''].map((h) => (
                      <th key={h} className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-sm text-muted-foreground">
                        {orders.length === 0 ? 'No orders yet.' : 'No orders match your search.'}
                      </td>
                    </tr>
                  ) : filtered.map((order) => {
                    const orderId = order.id ?? order._id ?? ''
                    const items = Array.isArray(order.items) ? order.items : []
                    const totalQty = items.reduce((sum, it) => sum + (it.quantity ?? 1), 0)
                    const firstItem = items[0]?.name ?? '—'
                    const total = Number(order.total ?? order.totalAmount ?? 0)
                    const status = (order.status ?? 'pending').toLowerCase()

                    return (
                      <tr
                        key={orderId}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <td className="px-6 py-4 text-sm font-mono text-muted-foreground">
                          {order.orderNumber ?? String(orderId).slice(-8).toUpperCase()}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-foreground">{order.customer ?? 'Unknown'}</p>
                          {order.user?.email && <p className="text-xs text-muted-foreground">{order.user.email}</p>}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">{order.date ?? '—'}</td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          {totalQty} {totalQty === 1 ? 'item' : 'items'}
                          <p className="text-xs text-muted-foreground truncate max-w-[120px]">{firstItem}</p>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-foreground">
                          ${total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div className="relative inline-flex items-center">
                            <select
                              value={status}
                              onChange={(e) => handleStatusChange(orderId, e.target.value)}
                              disabled={updatingOrderId === orderId}
                              className={cn(
                                'appearance-none text-xs font-semibold pl-3 pr-7 py-1.5 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-colors capitalize',
                                updatingOrderId === orderId && 'opacity-60 cursor-not-allowed',
                                statusColors[status] ?? statusColors.pending
                              )}
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s} className="text-foreground bg-background capitalize">
                                  {s.charAt(0).toUpperCase() + s.slice(1)}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={11} className="absolute right-2 pointer-events-none opacity-60" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <ChevronRight size={14} className="text-muted-foreground" />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <OrderDetailPanel
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
        updatingOrderId={updatingOrderId}
      />
    </div>
  )
}
