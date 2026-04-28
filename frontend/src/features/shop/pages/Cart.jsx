import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '@/features/shop/CartContext'
import { useLanguage } from '@/store/LanguageContext'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, tax, total, clearCart } = useCart()
  const navigate = useNavigate()
  const { t } = useLanguage()

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24">
        <Card className="border-border/70 bg-card/70 backdrop-blur-xl text-center shadow-2xl">
          <CardContent className="p-12">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-blue-500/20">
              <ShoppingBag size={44} className="text-primary" />
            </div>
            <h2 className="text-3xl font-black text-foreground mb-3">{t('cart.empty')}</h2>
            <p className="text-muted-foreground mb-8">{t('cart.emptyDesc')}</p>
            <Button asChild size="lg" className="rounded-xl shadow-lg">
              <Link to="/shop">{t('cart.continueShopping')} <ArrowRight size={18} /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary/80">Checkout Ready</p>
          <h1 className="text-3xl font-black text-foreground">{t('cart.title')}</h1>
        </div>
        <Button variant="ghost" onClick={clearCart} className="text-destructive hover:text-destructive">
          {t('cart.clearAll')}
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden border-border/70 bg-card/75 backdrop-blur-xl shadow-lg">
              <CardContent className="flex gap-4 p-4">
              <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{item.name}</h3>
                <p className="text-sm text-muted-foreground">{item.category}</p>
                <p className="text-sm font-bold text-foreground mt-1">${item.price.toFixed(2)}</p>
              </div>
              <div className="flex flex-col items-end justify-between shrink-0">
                <button onClick={() => removeItem(item.id)} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded">
                  <Trash2 size={16} />
                </button>
                <div className="flex items-center overflow-hidden rounded-xl border border-border bg-background/80">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-muted transition-colors">
                    <Minus size={14} />
                  </button>
                  <span className="px-3 text-sm font-semibold border-x border-border">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-muted transition-colors">
                    <Plus size={14} />
                  </button>
                </div>
                <p className="text-sm font-bold text-foreground">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary */}
        <Card className="h-fit border-border/70 bg-gradient-to-br from-card via-card to-primary/5 shadow-2xl">
          <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-bold text-foreground">{t('cart.orderSummary')}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{t('cart.subtotal')}</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{t('cart.tax')}</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{t('cart.shipping')}</span>
              <span className="text-green-600 dark:text-green-400">{subtotal >= 50 ? t('cart.freeShipping') : '$5.99'}</span>
            </div>
          </div>
          <div className="border-t border-border pt-3 flex justify-between font-bold text-foreground text-base">
            <span>{t('cart.total')}</span>
            <span>${(total + (subtotal < 50 ? 5.99 : 0)).toFixed(2)}</span>
          </div>
          <Button
            onClick={() => navigate('/checkout')}
            className="w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg"
          >
            {t('cart.checkout')} <ArrowRight size={18} />
          </Button>
          <Link to="/shop" className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← {t('cart.continueShopping')}
          </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
