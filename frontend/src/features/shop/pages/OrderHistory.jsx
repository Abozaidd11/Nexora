import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { BellRing, CheckCircle2, Clock3, Package, Star, Truck } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '@/services/api'
import { useAuth } from '@/features/auth/AuthContext'
import { useLanguage } from '@/store/LanguageContext'
import { cn } from '@/shared/utils/cn'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'

const statusStyles = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PROCESSING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  SHIPPED: 'bg-blue-50 text-blue-700 border-blue-200',
  DELIVERED: 'bg-green-50 text-green-700 border-green-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
}

function getProductId(item) {
  if (!item) return null
  if (typeof item.productId === 'string') return item.productId
  if (item.productId?._id) return item.productId._id
  if (item.product?._id) return item.product._id
  if (typeof item.product === 'string') return item.product
  return null
}

export default function OrderHistory() {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const queryClient = useQueryClient()
  const [activeReviewKey, setActiveReviewKey] = useState(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const notifiedRef = useRef(false)

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['my-orders-history'],
    queryFn: async () => {
      const res = await api.get('/orders/my-orders', { params: { page: 1, limit: 100 } })
      return res.data?.data ?? res.data
    },
  })

  const orders = useMemo(() => {
    const list = ordersData?.orders ?? []
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [ordersData])

  const deliveredItems = useMemo(() => {
    return orders.flatMap((order) => {
      if (order.status !== 'DELIVERED') return []
      const items = Array.isArray(order.items) ? order.items : []
      return items.map((item) => ({
        order,
        item,
        orderId: order._id,
        productId: getProductId(item),
      })).filter((entry) => !!entry.productId)
    })
  }, [orders])

  const uniqueDeliveredProductIds = useMemo(
    () => [...new Set(deliveredItems.map((d) => d.productId))],
    [deliveredItems]
  )

  const productReviewQueries = useQueries({
    queries: uniqueDeliveredProductIds.map((productId) => ({
      queryKey: ['product-reviews', productId],
      queryFn: async () => {
        const res = await api.get(`/reviews/product/${productId}`)
        return res.data?.data ?? res.data
      },
      enabled: !!productId,
    })),
  })

  const reviewedProductSet = useMemo(() => {
    const userId = String(user?._id || user?.id || '')
    const set = new Set()

    uniqueDeliveredProductIds.forEach((productId, idx) => {
      const reviews = productReviewQueries[idx]?.data?.reviews ?? []
      const hasMine = reviews.some((r) => String(r.user?._id || '') === userId)
      if (hasMine) set.add(productId)
    })

    return set
  }, [productReviewQueries, uniqueDeliveredProductIds, user])

  const pendingReviewItems = useMemo(
    () => deliveredItems.filter((d) => !reviewedProductSet.has(d.productId)),
    [deliveredItems, reviewedProductSet]
  )

  useEffect(() => {
    if (pendingReviewItems.length > 0 && !notifiedRef.current) {
      notifiedRef.current = true
      toast.success(t('orderHistory.reviewReminder', { count: pendingReviewItems.length }))
    }
  }, [pendingReviewItems.length, t])

  const reviewMutation = useMutation({
    mutationFn: async ({ productId, rating, comment }) => {
      return api.post('/reviews', { productId, rating, comment })
    },
    onSuccess: (_res, vars) => {
      toast.success(t('orderHistory.reviewSubmitted'))
      setReviewRating(0)
      setReviewComment('')
      setActiveReviewKey(null)
      queryClient.invalidateQueries({ queryKey: ['product-reviews', vars.productId] })
      queryClient.invalidateQueries({ queryKey: ['my-orders-history'] })
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || t('orderHistory.reviewSubmitFailed'))
    },
  })

  const locale = language === 'ar' ? 'ar-EG' : 'en-US'
  const statusLabel = (status) => t(`orders.${String(status || 'pending').toLowerCase()}`)

  return (
    <div className="relative min-h-[70vh] overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 right-0 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      </div>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/80">{t('orderHistory.customerArea')}</p>
            <h1 className="text-3xl md:text-4xl font-black text-foreground mt-1">{t('orderHistory.title')}</h1>
            <p className="text-sm text-muted-foreground mt-2">{t('orderHistory.subtitle')}</p>
          </div>
          <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
            <CardContent className="px-5 py-3">
              <p className="text-xs text-muted-foreground">{t('orderHistory.totalOrders')}</p>
              <p className="text-2xl font-black text-foreground">{orders.length}</p>
            </CardContent>
          </Card>
        </div>

        {pendingReviewItems.length > 0 && (
          <Card className="border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 to-primary/[0.06] shadow-lg dark:from-emerald-950/40 dark:to-primary/10">
            <CardContent className="flex items-start gap-3 p-4 md:p-5">
            <BellRing className="text-emerald-700 shrink-0 mt-0.5 dark:text-emerald-400" size={18} />
            <div>
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">{t('orderHistory.putYourReview')}</p>
              <p className="text-sm text-emerald-700 mt-1 dark:text-emerald-300/90">
                {t('orderHistory.reviewWaiting', { count: pendingReviewItems.length })}
              </p>
            </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : orders.length === 0 ? (
          <Card className="border-dashed border-border/70 bg-card/70 p-10 text-center shadow-xl backdrop-blur-xl">
            <CardContent className="p-0">
            <Package size={24} className="mx-auto text-muted-foreground" />
            <p className="text-lg font-semibold text-foreground mt-3">{t('orderHistory.noOrders')}</p>
            <p className="text-sm text-muted-foreground mt-1">{t('orderHistory.noOrdersHint')}</p>
            <Button asChild className="mt-4 rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg">
              <Link to="/shop">{t('orderHistory.startShopping')}</Link>
            </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = order.status || 'PENDING'
              const items = Array.isArray(order.items) ? order.items : []
              const totalQty = items.reduce((sum, item) => sum + (item.quantity || 1), 0)

              return (
                <article key={order._id} className="overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-2xl backdrop-blur-xl">
                  <div className="px-5 py-4 border-b border-border/70 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Order #{order.orderNumber || String(order._id).slice(-8).toUpperCase()}</p>
                      <p className="text-sm text-foreground font-semibold mt-1">{t('orderHistory.placedOn')} {new Date(order.createdAt).toLocaleDateString(locale)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold',
                          statusStyles[status] || 'bg-muted text-muted-foreground border-border'
                        )}
                      >
                        {status === 'DELIVERED' ? <CheckCircle2 size={12} /> : status === 'SHIPPED' ? <Truck size={12} /> : <Clock3 size={12} />}
                        {statusLabel(status)}
                      </span>
                      <p className="text-sm font-bold text-foreground">${Number(order.total || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="text-xs text-muted-foreground">{totalQty} {t('orderHistory.items')}</div>

                    <div className="space-y-3">
                      {items.map((item, idx) => {
                        const productId = getProductId(item)
                        const rowKey = `${order._id}:${productId || idx}`
                        const isDelivered = status === 'DELIVERED'
                        const alreadyReviewed = productId ? reviewedProductSet.has(productId) : false
                        const canReview = isDelivered && !!productId && !alreadyReviewed

                        return (
                          <div key={rowKey} className="rounded-xl border border-border/60 bg-background/40 p-4 backdrop-blur-sm">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-foreground">{item.name || 'Product'}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {t('orderHistory.qty')} {item.quantity || 1} x ${Number(item.price || 0).toFixed(2)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {productId && (
                                  <Link
                                    to={`/products/${productId}`}
                                    className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted"
                                  >
                                    {t('orderHistory.viewProduct')}
                                  </Link>
                                )}

                                {alreadyReviewed && (
                                  <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-semibold">
                                    {t('orderHistory.reviewed')}
                                  </span>
                                )}

                                {canReview && (
                                  <button
                                    onClick={() => {
                                      setActiveReviewKey((prev) => (prev === rowKey ? null : rowKey))
                                      setReviewRating(0)
                                      setReviewComment('')
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90"
                                  >
                                    {t('orderHistory.putYourReview')}
                                  </button>
                                )}
                              </div>
                            </div>

                            {activeReviewKey === rowKey && canReview && (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault()
                                  if (!reviewRating) {
                                    toast.error(t('orderHistory.chooseRatingFirst'))
                                    return
                                  }
                                  reviewMutation.mutate({
                                    productId,
                                    rating: reviewRating,
                                    comment: reviewComment,
                                  })
                                }}
                                className="mt-4 space-y-3"
                              >
                                <div>
                                  <p className="text-xs font-semibold text-foreground mb-1.5">{t('orderHistory.yourRating')}</p>
                                  <div className="flex items-center gap-1">
                                    {Array.from({ length: 5 }).map((_, i) => {
                                      const val = i + 1
                                      return (
                                        <button key={val} type="button" onClick={() => setReviewRating(val)} className="p-1">
                                          <Star
                                            size={18}
                                            className={cn(
                                              'text-yellow-400',
                                              val <= reviewRating ? 'fill-yellow-400' : 'fill-muted text-muted-foreground'
                                            )}
                                          />
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                                <textarea
                                  rows={3}
                                  value={reviewComment}
                                  onChange={(e) => setReviewComment(e.target.value)}
                                  placeholder={t('orderHistory.reviewPlaceholder')}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="submit"
                                    disabled={reviewMutation.isPending}
                                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-60"
                                  >
                                    {reviewMutation.isPending ? t('orderHistory.submitting') : t('orderHistory.submitReview')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setActiveReviewKey(null)}
                                    className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted"
                                  >
                                    {t('common.cancel')}
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
