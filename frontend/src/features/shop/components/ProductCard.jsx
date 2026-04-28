import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useCart } from '@/features/shop/CartContext'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/shared/utils/cn'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'
import { Badge } from '@/shared/components/ui/Badge'
import { useLanguage } from '@/store/LanguageContext'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { user } = useAuth()
  const { t } = useLanguage()
  const isAdmin = user?.role === 'admin'

  // API returns images[] with {url, alt, isMain} — find main or fall back to first
  const mainImage = product.images?.find((img) => img.isMain)?.url
    || product.images?.[0]?.url
    || product.image  // legacy fallback

  // category is a populated object { _id, name, slug } or a plain string
  const categoryName = product.category?.name ?? product.category ?? ''

  // rating is { average, count } object
  const ratingAvg = product.rating?.average ?? product.rating

  return (
    <Card className="group overflow-hidden border-border/70 bg-card/80 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${product._id ?? product.id}`} className="block relative overflow-hidden aspect-square bg-muted">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
        )}
        {product.discount > 0 && (
          <span className="absolute top-2 left-2">
            <Badge variant="destructive" className="font-bold">
            -{product.discount}%
            </Badge>
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <span className="text-sm font-semibold text-muted-foreground">{t('products.outOfStock')}</span>
          </div>
        )}
      </Link>

      <CardContent className="p-4 space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">{categoryName}</p>
        <Link to={`/products/${product._id ?? product.id}`}>
          <h3 className="font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        {ratingAvg != null && ratingAvg > 0 && (
          <div className="flex items-center gap-1">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">{Number(ratingAvg).toFixed(1)}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-foreground">
            ${(product.finalPrice ?? product.price * (1 - (product.discount || 0) / 100)).toFixed(2)}
          </span>
          {product.discount > 0 && (
            <span className="text-sm text-muted-foreground line-through">${Number(product.price).toFixed(2)}</span>
          )}
        </div>

        {isAdmin ? (
          <div className="space-y-2">
            <p className="text-center text-xs text-muted-foreground">{t('products.adminNoCart')}</p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/admin">{t('navigation.admin')}</Link>
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => addItem(product)}
            disabled={product.stock === 0}
            className={cn('w-full', product.stock === 0 && 'bg-muted text-muted-foreground hover:bg-muted')}
          >
            <ShoppingCart size={16} />
            {product.stock === 0 ? t('products.outOfStock') : t('products.addToCart')}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
