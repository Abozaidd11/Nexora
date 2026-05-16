import { Outlet, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Sun, Moon, Globe, User, LogOut, Menu, X, Receipt, Bell } from 'lucide-react'
import { useState } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/AuthContext'
import { useCart } from '@/features/shop/CartContext'
import { useLanguage } from '@/store/LanguageContext'
import api from '@/services/api'

function getProductId(item) {
  if (!item) return null
  if (typeof item.productId === 'string') return item.productId
  if (item.productId?._id) return item.productId._id
  if (item.product?._id) return item.product._id
  if (typeof item.product === 'string') return item.product
  return null
}

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    document.documentElement.classList.toggle('dark')
    setDark((d) => !d)
  }
  return { dark, toggle }
}

export default function ShopLayout() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const { dark, toggle } = useTheme()
  const { language, setLanguage, t } = useLanguage()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const isCustomer = !!user && user.role !== 'admin'

  const { data: ordersData } = useQuery({
    queryKey: ['header-my-orders'],
    queryFn: async () => {
      const res = await api.get('/orders/my-orders', { params: { page: 1, limit: 100 } })
      return res.data?.data ?? res.data
    },
    enabled: isCustomer,
    staleTime: 60_000,
  })

  const deliveredProductIds = Array.from(new Set(
    (ordersData?.orders ?? [])
      .filter((o) => o.status === 'DELIVERED')
      .flatMap((o) => (Array.isArray(o.items) ? o.items : []).map((item) => getProductId(item)))
      .filter(Boolean)
  ))

  const reviewQueries = useQueries({
    queries: deliveredProductIds.map((productId) => ({
      queryKey: ['header-product-reviews', productId],
      queryFn: async () => {
        const res = await api.get(`/reviews/product/${productId}`)
        return res.data?.data ?? res.data
      },
      enabled: isCustomer,
      staleTime: 60_000,
    })),
  })

  const myUserId = String(user?._id || user?.id || '')
  const reviewedProducts = new Set(
    deliveredProductIds.filter((productId, idx) => {
      const reviews = reviewQueries[idx]?.data?.reviews ?? []
      return reviews.some((r) => String(r.user?._id || '') === myUserId)
    })
  )
  const pendingReviewCount = deliveredProductIds.filter((id) => !reviewedProducts.has(id)).length

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navLinks = [
    { label: t('navigation.home'), to: '/' },
    { label: t('navigation.shop'), to: '/shop' },
    { label: t('navigation.about') || 'About', to: '/about' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 transition-transform duration-200 hover:scale-[1.02]">
              <span className="text-xl font-black bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-transparent">
                Nexora
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium"
                aria-label="Toggle language"
              >
                <Globe size={14} />
                {language === 'en' ? 'العربية' : 'English'}
              </button>

              <button onClick={toggle} className="p-2 rounded-lg hover:bg-muted transition-colors hover:scale-105" aria-label="Toggle theme">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {isCustomer && (
                <Link to="/cart" className="relative rounded-lg p-2 transition-colors hover:scale-105 hover:bg-muted">
                  <ShoppingCart size={18} />
                  {count > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
                      {count > 9 ? '9+' : count}
                    </span>
                  )}
                </Link>
              )}

              {isCustomer && (
                <Link to="/orders/history" className="relative p-2 rounded-lg hover:bg-muted transition-colors hover:scale-105" title="Review notifications">
                  <Bell size={18} />
                  {pendingReviewCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold">
                      {pendingReviewCount > 9 ? '9+' : pendingReviewCount}
                    </span>
                  )}
                </Link>
              )}

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen((o) => !o)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="w-7 h-7 overflow-hidden rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                      {user.profilePicture ? (
                        <img src={user.profilePicture} alt={user.name || 'Profile'} className="h-full w-full object-cover" />
                      ) : (
                        user.name?.[0]?.toUpperCase() ?? 'U'
                      )}
                    </div>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-xl shadow-lg py-2 z-50">
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-muted">
                        <User size={14} /> {t('navigation.profile')}
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-muted">
                          <User size={14} /> {t('navigation.admin')}
                        </Link>
                      )}
                      {isCustomer && (
                        <Link to="/orders/history" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-muted">
                          <Receipt size={14} /> {t('navigation.orderHistory')}
                        </Link>
                      )}
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  {t('auth.signIn')}
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button onClick={() => setMobileOpen((o) => !o)} className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors">
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-3 flex flex-col gap-3">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="text-sm font-medium text-foreground/70 hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-3 bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">Nexora</h3>
              <p className="text-sm text-muted-foreground">Your premium e-commerce destination for quality products.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Quick Links</h4>
              <div className="flex flex-col gap-2">
                {navLinks.map((l) => (
                  <Link key={l.to} to={l.to} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Contact</h4>
              <p className="text-sm text-muted-foreground">support@nexora.com</p>
              <p className="text-sm text-muted-foreground mt-1">+1 (555) 000-0000</p>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Nexora Commerce. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
