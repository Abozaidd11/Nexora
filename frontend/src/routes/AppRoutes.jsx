import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'

// Auth pages
import Login from '@/features/auth/pages/Login'
import Register from '@/features/auth/pages/Register'
import ForgotPassword from '@/features/auth/pages/ForgotPassword'
import ResetPassword from '@/features/auth/pages/ResetPassword'
import Profile from '@/features/auth/pages/Profile'

// Admin
import AdminLayout from '@/features/admin/layout/AdminLayout'
import Dashboard from '@/features/admin/pages/Dashboard'
import Products from '@/features/admin/pages/Products'
import ProductForm from '@/features/admin/pages/ProductForm'
import Orders from '@/features/admin/pages/Orders'
import Users from '@/features/admin/pages/Users'
import Analytics from '@/features/admin/pages/Analytics'
import Reviews from '@/features/admin/pages/Reviews'
import Settings from '@/features/admin/pages/Settings'

// Shop
import ShopLayout from '@/features/shop/layout/ShopLayout'
import Home from '@/features/shop/pages/Home'
import Shop from '@/features/shop/pages/Shop'
import ProductDetails from '@/features/shop/pages/ProductDetails'
import Cart from '@/features/shop/pages/Cart'
import Checkout from '@/features/shop/pages/Checkout'
import About from '@/features/shop/pages/About'
import OrderHistory from '@/features/shop/pages/OrderHistory'

/** Cart, checkout, and personal order history are for customers only — not store admins. */
function RequireCustomer({ children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}

function RequireAuthenticated({ children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

function RequireAdmin({ children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function GuestOnly({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  return children
}

const AppRoutes = () => {
  return (
    <>
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
        <Route path="/reset-password/:token" element={<GuestOnly><ResetPassword /></GuestOnly>} />

        {/* Admin routes */}
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="orders" element={<Orders />} />
          <Route path="users" element={<Users />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Shop routes */}
        <Route path="/" element={<ShopLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="about" element={<About />} />
          <Route path="profile" element={<RequireAuthenticated><Profile /></RequireAuthenticated>} />
          <Route path="orders/history" element={<RequireCustomer><OrderHistory /></RequireCustomer>} />
          <Route path="cart" element={<RequireCustomer><Cart /></RequireCustomer>} />
          <Route path="checkout" element={<RequireCustomer><Checkout /></RequireCustomer>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

    </>
  )
}

export default AppRoutes
