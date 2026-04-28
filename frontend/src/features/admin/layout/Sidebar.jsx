import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Star,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useLanguage } from '@/store/LanguageContext'
import { Badge } from '@/shared/components/ui/Badge'

const navConfig = [
  { to: '/admin', labelKey: 'admin.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', labelKey: 'admin.products', icon: Package },
  { to: '/admin/orders', labelKey: 'admin.orders', icon: ShoppingCart },
  { to: '/admin/users', labelKey: 'admin.users', icon: Users },
  { to: '/admin/reviews', labelKey: 'admin.reviews', icon: Star },
  { to: '/admin/analytics', labelKey: 'admin.analytics', icon: BarChart3 },
]

export default function Sidebar({ open, onToggle }) {
  const { t } = useLanguage()

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r border-border/70 bg-card/85 backdrop-blur-xl transition-all duration-300 ease-in-out shadow-[4px_0_24px_-12px_rgba(0,0,0,0.15)]',
        open ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center border-b border-border/70 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-blue-500 shadow-md">
          <span className="text-sm font-black text-primary-foreground">N</span>
        </div>
        {open && (
          <div className="ml-3 min-w-0 flex-1">
            <p className="truncate font-black bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-transparent">
              Nexora
            </p>
            <Badge variant="secondary" className="mt-0.5 h-5 px-1.5 text-[10px] font-semibold">Admin</Badge>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navConfig.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-primary via-indigo-500 to-blue-500 text-primary-foreground shadow-lg'
                  : 'text-muted-foreground hover:bg-accent/80 hover:text-accent-foreground'
              )
            }
          >
            <Icon size={18} className="shrink-0" />
            {open && <span className="truncate">{t(labelKey)}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Settings at bottom */}
      <div className="px-2 pb-4 border-t border-border pt-4">
        <NavLink
          to="/admin/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200',
              isActive
                ? 'bg-gradient-to-r from-primary via-indigo-500 to-blue-500 text-primary-foreground shadow-lg'
                : 'text-muted-foreground hover:bg-accent/80 hover:text-accent-foreground'
            )
          }
        >
          <Settings size={18} className="shrink-0" />
          {open && <span>{t('admin.settings')}</span>}
        </NavLink>
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border/70 bg-card/90 text-muted-foreground shadow-md backdrop-blur transition-colors hover:bg-accent hover:text-foreground"
        aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        {open ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </button>
    </aside>
  )
}
