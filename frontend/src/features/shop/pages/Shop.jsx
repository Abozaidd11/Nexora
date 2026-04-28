import { useState, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import axios from '@/services/api'
import ProductCard from '@/features/shop/components/ProductCard'
import { useLanguage } from '@/store/LanguageContext'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'

export default function Shop() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('createdAt:desc')
  const [page, setPage] = useState(1)
  const debounceRef = useRef(null)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const CATEGORIES = [
    { key: 'All', label: t('categories.all') },
    { key: 'Electronics', label: t('categories.electronics') },
    { key: 'Clothing', label: t('categories.clothing') },
    { key: 'Books', label: t('categories.books') },
    { key: 'Home & Garden', label: t('categories.homeGarden') },
    { key: 'Sports', label: t('categories.sports') },
  ]

  const SORT_OPTIONS = [
    { label: t('shop.sort.newest'), value: 'createdAt:desc' },
    { label: t('shop.sort.priceLow'), value: 'price:asc' },
    { label: t('shop.sort.priceHigh'), value: 'price:desc' },
    { label: t('shop.sort.bestRated'), value: 'rating:desc' },
  ]

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 400)
  }, [search])

  const { data, isLoading } = useQuery({
    queryKey: ['products', debouncedSearch, category, sort, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page, limit: 12, sort })
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (category !== 'All') params.set('category', category)
      const res = await axios.get(`/products?${params}`)
      // Backend wraps: { success, message, data: { products, pagination } }
      return res.data?.data ?? res.data
    },
    keepPreviousData: true,
  })

  const products = Array.isArray(data) ? data : (data?.products ?? [])
  const totalPages = data?.pagination?.pages ?? 1

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-foreground mb-8">{t('shop.title')}</h1>

      {/* Filters */}
      <Card className="mb-8 border-border/70 bg-card/70 backdrop-blur">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={t('shop.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1) }}
            className="px-3 py-2.5 text-sm border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => { setCategory(cat.key); setPage(1) }}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 hover:-translate-y-0.5 ${
              category === cat.key ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border text-foreground/70 hover:bg-muted'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Products grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-muted animate-pulse aspect-[3/4]" />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id ?? p._id} product={{ ...p, id: p.id ?? p._id }} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 text-muted-foreground">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">{t('shop.noProducts')}</p>
          <p className="text-sm">{t('shop.noProductsHint')}</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: totalPages }).map((_, i) => (
            <Button
              key={i}
              onClick={() => setPage(i + 1)}
              variant={page === i + 1 ? 'default' : 'outline'}
              size="icon"
              className="h-9 w-9 rounded-lg"
            >
              {i + 1}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
