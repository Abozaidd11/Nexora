import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Star, ShoppingCart, ArrowLeft, Truck, ShieldCheck, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react'
import axios from '@/services/api'
import { useCart } from '@/features/shop/CartContext'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/shared/utils/cn'
import { useLanguage } from '@/store/LanguageContext'
import { Button } from '@/shared/components/ui/Button'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Badge } from '@/shared/components/ui/Badge'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addItem } = useCart()
  const { t } = useLanguage()
  const isAdmin = user?.role === 'admin'
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(0)

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const res = await axios.get(`/products/${id}`)
      return res.data?.data ?? res.data?.product ?? res.data
    },
  })

  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['product-reviews', id],
    queryFn: async () => {
      const res = await axios.get(`/reviews/product/${id}`)
      return res.data?.data ?? res.data
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-6 bg-muted rounded animate-pulse w-full" />)}
        </div>
      </div>
    )
  }

  if (isError || !product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-32 text-center">
        <p className="text-xl font-semibold text-muted-foreground">Product not found.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary hover:underline text-sm">← Go back</button>
      </div>
    )
  }

  const images = product.images?.filter((i) => i.url) ?? []
  const mainImage = images[activeImg]?.url ?? images[0]?.url ?? null
  const discountedPrice = product.finalPrice ?? (product.price * (1 - (product.discount || 0) / 100))
  const ratingAvg = product.rating?.average ?? product.rating ?? null
  const ratingCount = product.rating?.count ?? product.reviewCount ?? 0
  const categoryName = product.category?.name ?? product.category ?? ''
  const reviews = reviewsData?.reviews ?? []

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image gallery */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-primary/10 via-muted to-blue-500/10 shadow-2xl">
            {mainImage ? (
              <img src={mainImage} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
            )}
            {product.discount > 0 && (
              <div className="absolute top-4 left-4">
                <Badge variant="destructive" className="px-3 py-1 text-sm font-bold">-{product.discount}%</Badge>
              </div>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-lg backdrop-blur hover:bg-background"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-lg backdrop-blur hover:bg-background"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={cn(
                    'shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors',
                    i === activeImg ? 'border-primary' : 'border-border hover:border-primary/50'
                  )}
                >
                  <img src={img.url} alt={img.alt || product.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <Card className="border-border/70 bg-card/75 shadow-2xl backdrop-blur-xl">
          <CardContent className="space-y-5 p-8">
          <div>
            <p className="mb-1 text-xs uppercase tracking-widest text-primary/80">{categoryName}</p>
            <h1 className="text-3xl font-extrabold text-foreground">{product.name}</h1>
          </div>

          {ratingAvg != null && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} className={cn('fill-yellow-400 text-yellow-400', i >= Math.round(ratingAvg) && 'fill-muted text-muted-foreground')} />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">{ratingAvg.toFixed(1)} ({ratingCount} reviews)</span>
            </div>
          )}

          <div className="flex items-end gap-3">
            <span className="text-4xl font-black text-foreground">${(+discountedPrice).toFixed(2)}</span>
            {product.discount > 0 && <span className="text-xl text-muted-foreground line-through mb-1">${(+product.price).toFixed(2)}</span>}
          </div>

          {product.description && (
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          <div className="text-sm text-muted-foreground">
            Availability:{' '}
            <span className={cn('font-semibold', product.stock > 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive')}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : t('products.outOfStock')}
            </span>
          </div>

          {/* Quantity — customers only */}
          {!isAdmin && product.stock > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Quantity:</span>
              <div className="flex items-center overflow-hidden rounded-xl border border-border bg-background/80">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 text-lg transition-colors hover:bg-muted">−</button>
                <span className="border-x border-border px-4 py-2 text-sm font-semibold">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="px-3 py-2 text-lg transition-colors hover:bg-muted">+</button>
              </div>
            </div>
          )}

          {isAdmin ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">{t('products.adminNoCart')}</p>
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/admin">{t('navigation.admin')}</Link>
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              onClick={() => addItem({ ...product, id: product.id ?? product._id }, qty)}
              disabled={product.stock === 0}
              className={cn(
                'w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 text-base shadow-lg',
                product.stock === 0 && 'bg-muted text-muted-foreground'
              )}
            >
              <ShoppingCart size={20} />
              {product.stock === 0 ? t('products.outOfStock') : t('products.addToCart')}
            </Button>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Truck size={14} className="text-primary" /> Free shipping over $50
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={14} className="text-primary" /> Secure checkout
            </div>
          </div>
          </CardContent>
        </Card>
      </div>

      {/* Reviews */}
      <section className="mt-14">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={18} className="text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Customer Reviews</h2>
          </div>

          {reviewsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-sm text-muted-foreground">
              No reviews yet. Be the first to review this product.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article key={review._id} className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm backdrop-blur">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-foreground">{review.user?.name || 'Customer'}</p>
                    <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={cn(
                          'text-yellow-400',
                          i < review.rating ? 'fill-yellow-400' : 'fill-muted text-muted-foreground'
                        )}
                      />
                    ))}
                  </div>
                  {review.comment && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{review.comment}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
