import { ShoppingCart, Package, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { Badge } from '@/shared/components/ui/Badge'
import { useLanguage } from '@/store/LanguageContext'
import { useAdmin } from '../AdminContext'

const statusVariant = {
  delivered: 'success',
  processing: 'warning',
  shipped: 'default',
  pending: 'secondary',
  cancelled: 'destructive',
}

export default function Dashboard() {
  const { t } = useLanguage()
  const { stats, orders } = useAdmin()

  const recentOrders = orders.slice(0, 5)

  const statCards = [
    {
      labelKey: 'admin.revenue',
      value: `$${stats.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: '+live',
      up: true,
      icon: TrendingUp,
      color: 'text-blue-500',
    },
    {
      labelKey: 'admin.totalOrders',
      value: stats.activeOrders.toString(),
      change: '+live',
      up: true,
      icon: ShoppingCart,
      color: 'text-green-500',
    },
    {
      labelKey: 'admin.delivered',
      value: stats.deliveredCount.toString(),
      change: '+live',
      up: true,
      icon: Package,
      color: 'text-purple-500',
    },
    {
      labelKey: 'admin.pending',
      value: stats.pendingCount.toString(),
      change: '+live',
      up: stats.pendingCount === 0,
      icon: Users,
      color: 'text-orange-500',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('admin.dashboard')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('admin.welcome')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.labelKey} className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-muted-foreground">{t(stat.labelKey)}</p>
                <stat.icon size={18} className={stat.color} />
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {stat.up
                  ? <ArrowUpRight size={14} className="text-green-500" />
                  : <ArrowDownRight size={14} className="text-destructive" />
                }
                <span className={`text-xs font-medium ${stat.up ? 'text-green-500' : 'text-destructive'}`}>
                  {stat.change}
                </span>
                <span className="text-xs text-muted-foreground ml-1">{t('admin.vsLastMonth')}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('admin.recentOrders')}</CardTitle>
            <a href="/admin/orders" className="text-sm text-primary hover:underline underline-offset-4">
              {t('admin.viewAll')}
            </a>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{t('admin.orderId')}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{t('admin.customer')}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3 hidden md:table-cell">{t('admin.product')}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{t('admin.amount')}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-6 py-3">{t('admin.status')}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-foreground">{order.id}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{order.customer}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground hidden md:table-cell">{order.product}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusVariant[order.status]} className="capitalize">
                        {t(`orders.${order.status}`) || order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
