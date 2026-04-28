import { createContext, useContext, useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import api from '@/services/api'
import { useLanguage } from '@/store/LanguageContext'
import { useAuth } from '@/features/auth/AuthContext'

const CartContext = createContext(undefined)

export function CartProvider({ children }) {
  const { t } = useLanguage()
  const { user } = useAuth()
  const [items, setItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('nx_cart') || '[]')
      // Sanitize legacy items: fix object categories and strip expired blob: image URLs
      return stored.map((i) => ({
        ...i,
        category: typeof i.category === 'object' ? (i.category?.name ?? '') : (i.category ?? ''),
        image: (i.image && !i.image.startsWith('blob:')) ? i.image : undefined,
      }))
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('nx_cart', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (user?.role !== 'admin') return
    setItems([])
    try {
      localStorage.removeItem('nx_cart')
    } catch {
      /* ignore */
    }
  }, [user?.role, user?._id, user?.id])

  const getLatestProduct = async (productId) => {
    const res = await api.get(`/products/${productId}`)
    return res.data?.data ?? res.data?.product ?? res.data
  }

  const addItem = async (product, requestedQuantity = 1) => {
    if (user?.role === 'admin') {
      toast.error(t('cart.errors.adminCannotPurchase'))
      return
    }
    // Normalize product shape — the API returns populated objects,
    // but we want flat primitives so Cart.jsx can render them safely.
    const id = product._id || product.id
    if (!id) {
      toast.error(t('cart.errors.unableToAdd'))
      return
    }

    let latest
    try {
      latest = await getLatestProduct(id)
    } catch {
      toast.error(t('cart.errors.verifyStockFailed'))
      return
    }

    if (!latest?.isActive) {
      toast.error(t('cart.errors.noLongerAvailable'))
      return
    }

    if ((latest.stock ?? 0) <= 0) {
      toast.error(t('cart.errors.outOfStock'))
      return
    }

    const safeRequestedQty = Math.max(1, Number(requestedQuantity) || 1)
    const image = product.images?.find((img) => img.isMain)?.url
      || product.images?.[0]?.url
      || product.image
    const categoryName = product.category?.name ?? product.category ?? ''
    const price = product.finalPrice ?? product.price
    const normalized = { ...product, id, image, category: categoryName, price }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === id)
      const nextQuantity = (existing?.quantity ?? 0) + safeRequestedQty

      if (nextQuantity > latest.stock) {
        toast.error(t('cart.errors.onlyXAvailable', { count: latest.stock }))
        return prev
      }

      if (existing) {
        toast.success(t('cart.messages.quantityUpdated'))
        return prev.map((i) => i.id === id ? { ...i, quantity: nextQuantity } : i)
      }
      toast.success(t('cart.messages.addedToCart'))
      return [...prev, { ...normalized, quantity: safeRequestedQty }]
    })
  }

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
    toast.success(t('cart.messages.removedFromCart'))
  }

  const updateQuantity = async (id, quantity) => {
    if (user?.role === 'admin') {
      toast.error(t('cart.errors.adminCannotPurchase'))
      return
    }
    if (quantity < 1) { removeItem(id); return }

    let latest
    try {
      latest = await getLatestProduct(id)
    } catch {
      toast.error(t('cart.errors.verifyStockFailed'))
      return
    }

    if (!latest?.isActive || (latest.stock ?? 0) <= 0) {
      removeItem(id)
      toast.error(t('cart.errors.removedNoLongerInStock'))
      return
    }

    if (quantity > latest.stock) {
      toast.error(t('cart.errors.onlyXAvailable', { count: latest.stock }))
      setItems((prev) => prev.map((i) => i.id === id ? { ...i, quantity: latest.stock } : i))
      return
    }

    setItems((prev) => prev.map((i) => i.id === id ? { ...i, quantity } : i))
  }

  const clearCart = () => setItems([])

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const tax = subtotal * 0.08
  const total = subtotal + tax
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, subtotal, tax, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
