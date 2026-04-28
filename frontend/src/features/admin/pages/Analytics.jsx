import { useEffect, useState } from 'react'
import { TrendingUp, ShoppingCart, Users, Package } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/Card'
import { useLanguage } from '@/store/LanguageContext'
import api from '@/services/api'

const MAX_BAR_HEIGHT = 160 // px

export default function Analytics() {
  const { t } = useLanguage()
  const [data, setData] = useState(null)
  const [trend, setTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/dashboard'),
      api.get('/analytics/revenue', { params: { period: 'month' } }),
    ])
      .then(([dashRes, revRes]) => {
        setData(dashRes.data?.data ?? null)
        const trendData = revRes.data?.data?.charts?.trend?.data ?? []
        setTrend(trendData)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const fmt = (n) =>
    n == null ? '—' : n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Number(n).toFixed(2)}`

  const metrics = data
    ? [
        {
          labelKey: 'admin.revenueThisMonth',
          value: fmt(data.revenue?.thisMonth),
          subLabel: `${fmt(data.revenue?.total)} ${t('admin.allTime')}`,
          icon: TrendingUp,
        },
        {
          labelKey: 'admin.ordersThisWeek',
          value: String(data.orders?.thisMonth ?? 0),
          subLabel: `${data.orders?.total ?? 0} ${t('admin.allTime')}`,
          icon: ShoppingCart,
        },
        {
          labelKey: 'admin.newCustomers',
          value: String(data.users?.new ?? 0),
          subLabel: `${data.users?.total ?? 0} ${t('admin.totalUsers')}`,
          icon: Users,
        },
        {
          labelKey: 'admin.productsSold',
          value: String(data.products?.total ?? 0),
          subLabel: `${data.products?.inStock ?? 0} ${t('admin.inStock')}`,
          icon: Package,
        },
      ]
    : []

  const maxValue = trend.length ? Math.max(...trend.map((d) => d.revenue ?? 0), 1) : 1

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
          {t('admin.analytics')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('admin.analyticsSubtitle')}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardContent className="p-6">
                <div className="h-16 rounded-xl bg-muted animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {metrics.map((m) => (
            <Card key={m.labelKey} className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <m.icon size={18} className="text-muted-foreground" />
                </div>
                <p className="text-2xl font-bold text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{t(m.labelKey)}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5">{m.subLabel}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Bar Chart */}
      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <CardTitle>{t('admin.revenueOverTime')}</CardTitle>
          <CardDescription>{t('admin.monthlyRevenue')}</CardDescription>
        </CardHeader>
        <CardContent className="pt-2 pb-4">
          {trend.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {loading ? t('admin.loading') : t('admin.noDataYet')}
            </p>
          ) : (
            <div className="flex items-end gap-3 px-4" style={{ height: `${MAX_BAR_HEIGHT + 28}px` }}>
              {trend.map((item) => {
                const barHeight = Math.max(4, Math.round((item.revenue / maxValue) * MAX_BAR_HEIGHT))
                const label = item.date ? item.date.slice(0, 7) : ''
                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full cursor-pointer rounded-t-lg bg-gradient-to-t from-primary via-indigo-500 to-blue-400/90 transition-opacity hover:opacity-90"
                      style={{ height: `${barHeight}px` }}
                      title={`${label}: $${item.revenue?.toFixed(2)}`}
                    />
                    <span className="text-xs text-muted-foreground shrink-0">{label.slice(5)}</span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

