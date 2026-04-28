import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Star, ShieldCheck, Truck, RotateCcw } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import axios from '@/services/api'
import ProductCard from '@/features/shop/components/ProductCard'
import { useLanguage } from '@/store/LanguageContext'
import { Button } from '@/shared/components/ui/Button'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Badge } from '@/shared/components/ui/Badge'

export default function Home() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const CATEGORIES = [
    { key: 'All', label: t('categories.all') },
    { key: 'Electronics', label: t('categories.electronics') },
    { key: 'Clothing', label: t('categories.clothing') },
    { key: 'Books', label: t('categories.books') },
    { key: 'Home & Garden', label: t('categories.homeGarden') },
    { key: 'Sports', label: t('categories.sports') },
  ]

  const FEATURES = [
    { icon: Truck, title: t('home.features.freeShipping'), desc: t('home.features.freeShippingDesc') },
    { icon: RotateCcw, title: t('home.features.easyReturns'), desc: t('home.features.easyReturnsDesc') },
    { icon: ShieldCheck, title: t('home.features.securePayment'), desc: t('home.features.securePaymentDesc') },
    { icon: Star, title: t('home.features.fiveStarReviews'), desc: t('home.features.fiveStarReviewsDesc') },
  ]

  const { data, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const res = await axios.get('/products?limit=8&sort=createdAt:desc')
      return res.data?.data?.products ?? res.data?.products ?? []
    },
  })

  const products = Array.isArray(data) ? data : []
  const filtered = products.filter((p) => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || p.category?.name === category
    return matchSearch && matchCat
  })

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 -right-24 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      </div>
      {/* Hero */}
      <section className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <Badge variant="secondary" className="animate-in fade-in duration-500">Modern Shopping Experience</Badge>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground">
            {t('home.heroTitle')}{' '}
            <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
              {t('home.heroTitleHighlight')}
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="rounded-xl shadow-lg hover:shadow-primary/20">
              <Link to="/shop">{t('home.shopNow')} <ArrowRight size={18} /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-xl backdrop-blur">
              <Link to="/about">{t('home.learnMore')}</Link>
            </Button>
          </div>

          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={t('home.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="border-y border-border bg-muted/30 py-8 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="border-border/70 bg-card/60 backdrop-blur">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 hover:-translate-y-0.5 ${
                category === cat.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background border-border text-foreground/70 hover:bg-muted'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">{t('home.featuredProducts')}</h2>
          <Button asChild variant="ghost" className="text-primary">
            <Link to="/shop">{t('home.viewAll')} <ArrowRight size={14} /></Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-muted animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id ?? product._id} product={{ ...product, id: product.id ?? product._id }} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">{t('home.noProducts')}</p>
            <p className="text-sm">{t('home.noProductsHint')}</p>
          </div>
        )}
      </section>
    </div>
  )
}
