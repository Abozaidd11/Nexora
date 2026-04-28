import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, RefreshCw, ImageOff } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/shared/components/ui/Card'
import { Badge } from '@/shared/components/ui/Badge'
import { Button } from '@/shared/components/ui/Button'
import { Input } from '@/shared/components/ui/Input'
import { cn } from '@/shared/utils/cn'
import { productService } from '@/services/productService'
import { useLanguage } from '@/store/LanguageContext'

const STATUS_STYLES = {
  active: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800',
  draft: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800',
  hidden: 'bg-muted text-muted-foreground border-border',
}

export default function Products() {
  const navigate = useNavigate()
  const { t, isRTL } = useLanguage()
  const cellAlign = isRTL ? 'text-end' : 'text-start'

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await productService.getAdminProducts()
      const raw = res.data
      setProducts(Array.isArray(raw) ? raw : (raw?.products ?? []))
    } catch (err) {
      const status = err?.response?.status
      if (status === 401 || status === 403) {
        setError(t('admin.productsPage.sessionExpired'))
      } else {
        setError(t('admin.productsPage.loadFailed'))
      }
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    (p.category?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.brand || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await productService.deleteProduct(deleteTarget._id)
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id))
    } catch {
      // ignore
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  const handleToggleStatus = async (product) => {
    setTogglingId(product._id)
    try {
      const res = await productService.toggleProductStatus(product._id)
      const updated = res.data
      setProducts((prev) => prev.map((p) => p._id === updated._id ? updated : p))
    } catch {
      // ignore
    } finally {
      setTogglingId(null)
    }
  }

  const mainImage = (product) => product.images?.find((i) => i.isMain) || product.images?.[0]

  const tableHeaders = [
    { key: 'image', label: t('admin.productsPage.colImage') },
    { key: 'name', label: t('admin.productsPage.colName') },
    { key: 'category', label: t('admin.productsPage.colCategory') },
    { key: 'price', label: t('admin.productsPage.colPrice') },
    { key: 'disc', label: t('admin.productsPage.colDiscount') },
    { key: 'stock', label: t('admin.productsPage.colStock') },
    { key: 'status', label: t('admin.productsPage.colStatus') },
    { key: 'actions', label: t('admin.productsPage.colActions') },
  ]

  const statusLabel = (status) => {
    const s = (status || 'hidden').toLowerCase()
    if (s === 'active') return t('admin.productForm.active')
    if (s === 'draft') return t('admin.productForm.draft')
    return t('admin.productForm.hidden')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
              {t('admin.products')}
            </h1>
            <Badge variant="secondary" className="text-[10px] font-semibold uppercase tracking-wider">
              {t('admin.productsPage.catalogBadge')}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {loading
              ? t('admin.productsPage.loading')
              : t('admin.productsPage.totalProducts', { count: products.length })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchProducts}
            className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-accent"
            title={t('admin.productsPage.refresh')}
            type="button"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <Button
            onClick={() => navigate('/admin/products/new')}
            className="rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 font-semibold shadow-lg hover:opacity-95"
          >
            <Plus size={16} /> {t('admin.productsPage.addProduct')}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3 text-sm text-destructive flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={fetchProducts} className="text-xs underline underline-offset-2">
            {t('admin.productsPage.retry')}
          </button>
        </div>
      )}

      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('admin.productsPage.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-sm">
                {search ? t('admin.productsPage.noMatch') : t('admin.productsPage.empty')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    {tableHeaders.map((h) => (
                      <th
                        key={h.key}
                        className={cn(
                          'px-3 py-3 text-xs font-medium text-muted-foreground sm:px-4',
                          h.key === 'image' ? 'w-14 min-w-[3.5rem] text-center' : cellAlign,
                          'first:ps-4 first:pe-2 last:ps-2 last:pe-4 sm:first:ps-5 sm:last:pe-5'
                        )}
                      >
                        {h.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => {
                    const img = mainImage(product)
                    return (
                      <tr key={product._id} className="border-b border-border/50 transition-colors hover:bg-muted/30">
                        <td className="w-14 min-w-[3.5rem] px-3 py-3 pe-2 ps-4 sm:ps-5">
                          <div className="flex justify-center">
                            {img ? (
                              <img src={img.url} alt={img.alt || product.name} className="h-10 w-10 rounded-lg border border-border object-cover" onError={(e) => { e.target.style.display='none' }} />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted">
                                <ImageOff size={14} className="text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className={cn('max-w-[160px] px-3 py-3 sm:px-4', cellAlign)}>
                          <p className="text-sm font-medium text-foreground line-clamp-1">{product.name}</p>
                          {product.brand && <p className="text-xs text-muted-foreground">{product.brand}</p>}
                        </td>
                        <td className={cn('px-3 py-3 text-sm text-muted-foreground sm:px-4', cellAlign)}>
                          {product.category?.name || t('admin.productsPage.emDash')}
                        </td>
                        <td className={cn('px-3 py-3 text-sm font-semibold text-foreground sm:px-4', cellAlign)}>
                          ${(product.finalPrice ?? product.price)?.toFixed(2) ?? t('admin.productsPage.emDash')}
                        </td>
                        <td className={cn('px-3 py-3 text-sm sm:px-4', cellAlign)}>
                          {product.discount > 0 ? (
                            <span className="font-medium text-red-500">-{product.discount}%</span>
                          ) : (
                            t('admin.productsPage.emDash')
                          )}
                        </td>
                        <td className={cn('px-3 py-3 text-sm sm:px-4', cellAlign)}>
                          <span className={cn('font-medium',
                            product.stock === 0 ? 'text-destructive' :
                            product.stock <= (product.lowStockThreshold || 10) ? 'text-orange-500' : 'text-foreground'
                          )}>
                            {product.stock}
                          </span>
                        </td>
                        <td className={cn('px-3 py-3 sm:px-4', cellAlign)}>
                          <span
                            className={cn(
                              'inline-block rounded-full border px-2 py-0.5 text-xs font-semibold capitalize',
                              STATUS_STYLES[product.status] || STATUS_STYLES.hidden
                            )}
                          >
                            {statusLabel(product.status)}
                          </span>
                        </td>
                        <td className="px-3 py-3 ps-2 pe-4 sm:pe-5">
                          <div className={cn('flex items-center gap-1', isRTL ? 'justify-start' : 'justify-end')}>
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                              title={t('admin.productsPage.edit')}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(product)}
                              disabled={togglingId === product._id}
                              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
                              title={
                                product.status === 'active'
                                  ? t('admin.productsPage.toggleHide')
                                  : t('admin.productsPage.toggleShow')
                              }
                            >
                              {product.status === 'active' ? <ToggleRight size={14} className="text-green-500" /> : <ToggleLeft size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              title={t('admin.productsPage.delete')}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border/70 bg-card/95 p-6 shadow-2xl backdrop-blur-xl">
            <h2 className="text-lg font-semibold text-foreground">{t('admin.productsPage.deleteTitle')}</h2>
            <p className="mt-2 mb-6 text-sm text-muted-foreground">
              {t('admin.productsPage.deleteConfirm', { name: deleteTarget.name })}
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" type="button" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                {t('admin.productsPage.cancel')}
              </Button>
              <Button variant="destructive" type="button" onClick={handleDelete} disabled={deleting}>
                {deleting ? t('admin.productsPage.deleting') : t('admin.productsPage.deleteAction')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
