import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLanguage } from '@/store/LanguageContext'
import { toast } from 'react-hot-toast'
import {
  ArrowLeft, Save, Eye, EyeOff, Plus, X, ImagePlus, Star,
  DollarSign, Package, Tag, Info
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'
import { Input } from '@/shared/components/ui/Input'
import { cn } from '@/shared/utils/cn'
import { productService } from '@/services/productService'
import api from '@/services/api'

const EMPTY_FORM = {
  name: '',
  description: '',
  brand: '',
  category: '',
  price: '',
  discount: '0',
  stock: '',
  lowStockThreshold: '10',
  tags: '',
  status: 'active',
  images: [],        // [{ url, alt, isMain }]
  imageUrl: '',      // temp input
}

function computeFinalPrice(price, discount) {
  const p = parseFloat(price)
  const d = parseFloat(discount) || 0
  if (isNaN(p) || p <= 0) return null
  return (p - (p * d / 100)).toFixed(2)
}

function validate(form, t) {
  const errors = {}
  if (!form.name.trim() || form.name.trim().length < 3)
    errors.name = t('admin.productForm.validation.nameMin')
  if (!form.description.trim() || form.description.trim().length < 10)
    errors.description = t('admin.productForm.validation.descriptionMin')
  if (!form.price || Number(form.price) <= 0)
    errors.price = t('admin.productForm.validation.pricePositive')
  if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock)))
    errors.stock = t('admin.productForm.validation.stockNonNegative')
  if (!form.category)
    errors.category = t('admin.productForm.validation.categoryRequired')
  if (form.discount !== '' && (Number(form.discount) < 0 || Number(form.discount) > 100))
    errors.discount = t('admin.productForm.validation.discountRange')
  return errors
}

export default function ProductForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { t } = useLanguage()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetchingProduct, setFetchingProduct] = useState(isEdit)
  const [serverError, setServerError] = useState('')
  const [showPreview, setShowPreview] = useState(true)

  const finalPrice = computeFinalPrice(form.price, form.discount)

  // Load categories
  useEffect(() => {
    productService.getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
  }, [])

  // Load product if editing
  useEffect(() => {
    if (!isEdit) return
    setFetchingProduct(true)
    productService.getProductById(id)
      .then((res) => {
        const p = res.data
        setForm({
          name: p.name || '',
          description: p.description || '',
          brand: p.brand || '',
          category: p.category?._id || p.category || '',
          price: p.price?.toString() || '',
          discount: (p.discount ?? 0).toString(),
          stock: p.stock?.toString() || '',
          lowStockThreshold: (p.lowStockThreshold ?? 10).toString(),
          tags: (p.tags || []).join(', '),
          status: p.status || 'active',
          images: p.images || [],
          imageUrl: '',
        })
      })
      .catch(() => setServerError(t('admin.productForm.loadFailed')))
      .finally(() => setFetchingProduct(false))
  }, [id, isEdit, t])

  const set = useCallback((field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }, [])

  const addImageUrl = () => {
    const url = form.imageUrl.trim()
    if (!url) return
    const isMain = form.images.length === 0
    const defaultAlt = t('admin.productForm.defaultImageAlt')
    setForm((f) => ({
      ...f,
      images: [...f.images, { url, alt: f.name || defaultAlt, isMain }],
      imageUrl: '',
    }))
  }

  const removeImage = (idx) => {
    setForm((f) => {
      const imgs = f.images.filter((_, i) => i !== idx)
      // if removed was main, make first the main
      if (f.images[idx]?.isMain && imgs.length > 0) imgs[0].isMain = true
      return { ...f, images: imgs }
    })
  }

  const setMainImage = (idx) => {
    setForm((f) => ({
      ...f,
      images: f.images.map((img, i) => ({ ...img, isMain: i === idx })),
    }))
  }

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    e.target.value = '' // reset input immediately

    // Show a temporary preview while uploading
    const previews = files.map((file) => ({
      url: URL.createObjectURL(file),
      alt: file.name,
      isMain: false,
      _uploading: true,
    }))
    setForm((f) => {
      const combined = [...f.images, ...previews]
      if (!combined.some((img) => img.isMain) && combined.length > 0) combined[0].isMain = true
      return { ...f, images: combined }
    })

    // Upload each file to the backend and replace the blob URL with the real one
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const previewUrl = previews[i].url
      try {
        const formData = new FormData()
        formData.append('image', file)
        const res = await api.post('/admin/upload', formData, {
          headers: { 'Content-Type': undefined },  // let browser set multipart boundary automatically
        })
        const realUrl = res.data?.data?.url || res.data?.url
        if (!realUrl) throw new Error('No URL returned')
        setForm((f) => ({
          ...f,
          images: f.images.map((img) =>
            img.url === previewUrl ? { ...img, url: realUrl, _uploading: false } : img
          ),
        }))
        // Revoke the temporary blob now that we have the real URL
        URL.revokeObjectURL(previewUrl)
      } catch (err) {
        console.error('Upload failed:', err?.response?.data || err.message)
        const uploadMsg = err?.response?.data?.message || err.message || t('admin.productForm.toastUploadUnknown')
        toast.error(t('admin.productForm.toastUploadFailed', { message: uploadMsg }))
        // Remove failed upload from list
        setForm((f) => ({ ...f, images: f.images.filter((img) => img.url !== previewUrl) }))
        URL.revokeObjectURL(previewUrl)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form, t)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setServerError('')

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category,
      price: Number(form.price),
      discount: form.discount === '' ? 0 : Number(form.discount),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold) || 10,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      status: form.status,
      images: form.images.length > 0 ? form.images : undefined,
    }

    try {
      if (isEdit) {
        await productService.updateProduct(id, payload)
        toast.success(
          payload.discount > 0
            ? t('admin.productForm.toastSavedWithDiscount', { discount: String(payload.discount) })
            : t('admin.productForm.toastProductSaved')
        )
      } else {
        await productService.createProduct(payload)
        toast.success(t('admin.productForm.toastProductCreated'))
      }
      navigate('/admin/products')
    } catch (err) {
      const msg = err.response?.data?.message || t('admin.productForm.toastGenericError')
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors && Array.isArray(fieldErrors)) {
        const fe = {}
        fieldErrors.forEach((e) => { fe[e.field] = e.message })
        setErrors(fe)
      }
      setServerError(msg)
      toast.error(msg)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setLoading(false)
    }
  }

  if (fetchingProduct) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  const mainImage = form.images.find((i) => i.isMain) || form.images[0]
  const tagsArr = form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/products')}
            className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-accent"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
              {isEdit ? t('admin.productForm.editProduct') : t('admin.productForm.addProduct')}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {isEdit ? t('admin.productForm.updateDetails') : t('admin.productForm.fillDetails')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-accent transition-colors"
          >
            {showPreview ? <EyeOff size={15} /> : <Eye size={15} />}
            {showPreview ? t('admin.productForm.hidePreview') : t('admin.productForm.showPreview')}
          </button>
        </div>
      </div>

      {serverError && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className={cn('grid gap-6', showPreview ? 'xl:grid-cols-3' : 'xl:grid-cols-1')}>

          {/* ── Form Panel ───────────────────────────────────────────────── */}
          <div className={cn('space-y-5', showPreview ? 'xl:col-span-2' : '')}>

            {/* Basic Info */}
            <Card className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info size={16} className="text-primary" /> {t('admin.productForm.basicInfo')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field label={t('admin.productForm.productTitle')} error={errors.name}>
                  <Input
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder={t('admin.productForm.placeholders.productTitle')}
                    className={errors.name ? 'border-destructive' : ''}
                  />
                </Field>

                <Field label={t('admin.productForm.description')} error={errors.description}>
                  <textarea
                    value={form.description}
                    onChange={(e) => set('description', e.target.value)}
                    rows={4}
                    placeholder={t('admin.productForm.placeholders.productDescription')}
                    className={cn(
                      'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground',
                      'focus:outline-none focus:ring-2 focus:ring-primary resize-none',
                      errors.description ? 'border-destructive' : 'border-input'
                    )}
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label={t('admin.productForm.category')} error={errors.category}>
                    <select
                      value={form.category}
                      onChange={(e) => set('category', e.target.value)}
                      className={cn(
                        'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground',
                        'focus:outline-none focus:ring-2 focus:ring-primary',
                        errors.category ? 'border-destructive' : 'border-input'
                      )}
                    >
                      <option value="">{t('admin.productForm.selectCategory')}</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label={t('admin.productForm.brand')}>
                    <Input
                      value={form.brand}
                      onChange={(e) => set('brand', e.target.value)}
                      placeholder={t('admin.productForm.placeholders.brand')}
                    />
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <DollarSign size={16} className="text-green-500" /> {t('admin.productForm.pricing')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Field label={t('admin.productForm.price')} error={errors.price}>
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => set('price', e.target.value)}
                      placeholder="0.00"
                      className={errors.price ? 'border-destructive' : ''}
                    />
                  </Field>

                  <Field label={t('admin.productForm.discount')} error={errors.discount}>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={form.discount}
                      onChange={(e) => set('discount', e.target.value)}
                      placeholder="0"
                      className={errors.discount ? 'border-destructive' : ''}
                    />
                  </Field>

                  <Field label={t('admin.productForm.finalPrice')}>
                    <div className={cn(
                      'flex items-center rounded-xl border border-input bg-muted px-3 h-10 text-sm font-semibold',
                      finalPrice ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
                    )}>
                      {finalPrice ? `$${finalPrice}` : '—'}
                    </div>
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Package size={16} className="text-blue-500" /> {t('admin.productForm.inventory')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label={t('admin.productForm.stockQty')} error={errors.stock}>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(e) => set('stock', e.target.value)}
                      placeholder="0"
                      className={errors.stock ? 'border-destructive' : ''}
                    />
                  </Field>

                  <Field label={t('admin.productForm.lowStockThreshold')}>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={form.lowStockThreshold}
                      onChange={(e) => set('lowStockThreshold', e.target.value)}
                      placeholder="10"
                    />
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ImagePlus size={16} className="text-purple-500" /> {t('admin.productForm.images')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={form.imageUrl}
                    onChange={(e) => set('imageUrl', e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImageUrl())}
                    placeholder={t('admin.productForm.pasteUrl')}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" onClick={addImageUrl}>
                    <Plus size={15} /> {t('common.add')}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <ImagePlus size={15} /> {t('admin.productForm.uploadFromDevice')}
                  </Button>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {form.images.map((img, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'relative group rounded-xl border overflow-hidden aspect-square cursor-pointer',
                          img.isMain ? 'ring-2 ring-primary' : 'ring-1 ring-border'
                        )}
                        onClick={() => setMainImage(idx)}
                        title={t('admin.productForm.clickToSetMain')}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'https://placehold.co/200x200?text=Image' }}
                        />
                        {img.isMain && !img._uploading && (
                          <div className="absolute top-1.5 left-1.5 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1">
                            <Star size={9} /> {t('admin.productForm.main')}
                          </div>
                        )}
                        {img._uploading && (
                          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                            <span className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeImage(idx) }}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-destructive text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {form.images.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center text-muted-foreground">
                    <ImagePlus size={24} className="mx-auto mb-2 opacity-40" />
                    <p className="text-sm">{t('admin.productForm.noImages')}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tags & Status */}
            <Card className="border-border/70 bg-card/80 shadow-lg backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Tag size={16} className="text-orange-500" /> {t('admin.productForm.tagsAndStatus')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field label={t('admin.productForm.tags')}>
                  <Input
                    value={form.tags}
                    onChange={(e) => set('tags', e.target.value)}
                    placeholder={t('admin.productForm.tagsPlaceholder')}  
                  />
                  {tagsArr.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {tagsArr.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Field>

                <Field label={t('admin.productForm.status')}>
                  <div className="flex gap-2 flex-wrap">
                    {['active', 'draft', 'hidden'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => set('status', s)}
                        className={cn(
                          'px-4 py-2 rounded-xl text-sm font-medium border transition-all capitalize',
                          form.status === s
                            ? s === 'active'
                              ? 'bg-green-50 border-green-300 text-green-700 dark:bg-green-950 dark:text-green-400 dark:border-green-700'
                              : s === 'draft'
                              ? 'bg-yellow-50 border-yellow-300 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-700'
                              : 'bg-muted border-border text-muted-foreground'
                            : 'border-border text-muted-foreground hover:bg-accent'
                        )}
                      >
                        {s === 'active' ? t('admin.productForm.active') : s === 'draft' ? t('admin.productForm.draft') : t('admin.productForm.hidden')}
                      </button>
                    ))}
                  </div>
                </Field>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pb-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/admin/products')}
                disabled={loading}
              >
                {t('admin.productForm.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="min-w-[120px] rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 font-semibold shadow-lg hover:opacity-95"
              >
                {loading
                  ? <span className="flex items-center gap-2"><span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" /> {t('admin.productForm.saving')}</span>
                  : <span className="flex items-center gap-2"><Save size={15} /> {isEdit ? t('admin.productForm.saveChanges') : t('admin.productForm.createProduct')}</span>
                }
              </Button>
            </div>
          </div>

          {/* ── Live Preview Panel ───────────────────────────────────────── */}
          {showPreview && (
            <div className="xl:col-span-1">
              <div className="sticky top-6 space-y-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
                  {t('admin.productForm.livePreview')}
                </p>
                <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
                  {/* Image */}
                  <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
                    {mainImage ? (
                      <img
                        src={mainImage.url}
                        alt={mainImage.alt}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = 'https://placehold.co/400x250?text=Product+Image' }}
                      />
                    ) : (
                      <div className="text-muted-foreground flex flex-col items-center gap-2">
                        <ImagePlus size={32} className="opacity-30" />
                        <span className="text-xs">{t('admin.productForm.noImage')}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Status badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full border capitalize',
                        form.status === 'active' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800'
                          : form.status === 'draft' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800'
                          : 'bg-muted text-muted-foreground border-border'
                      )}>
                        {form.status === 'active'
                          ? t('admin.productForm.active')
                          : form.status === 'draft'
                            ? t('admin.productForm.draft')
                            : t('admin.productForm.hidden')}
                      </span>
                      {form.brand && (
                        <span className="text-xs text-muted-foreground">{form.brand}</span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-foreground text-base leading-snug">
                      {form.name || (
                        <span className="italic text-muted-foreground">{t('admin.productForm.previewTitlePlaceholder')}</span>
                      )}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {form.description || t('admin.productForm.previewDescPlaceholder')}
                    </p>

                    {/* Pricing */}
                    <div className="flex items-baseline gap-2">
                      {finalPrice ? (
                        <>
                          <span className="text-lg font-bold text-foreground">${finalPrice}</span>
                          {Number(form.discount) > 0 && (
                            <>
                              <span className="text-sm line-through text-muted-foreground">${Number(form.price).toFixed(2)}</span>
                              <span className="text-xs font-semibold text-red-500">-{form.discount}%</span>
                            </>
                          )}
                        </>
                      ) : (
                        <span className="text-lg font-bold text-muted-foreground">{t('admin.productForm.previewPriceDash')}</span>
                      )}
                    </div>

                    {/* Stock */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {t('admin.productForm.stock')}:{' '}
                        <strong className="text-foreground">{form.stock || t('admin.productsPage.emDash')}</strong>
                      </span>
                      {form.stock !== '' && Number(form.stock) <= Number(form.lowStockThreshold) && Number(form.stock) > 0 && (
                        <span className="text-orange-500 font-semibold">⚠ {t('admin.productForm.lowStock')}</span>
                      )}
                      {form.stock !== '' && Number(form.stock) === 0 && (
                        <span className="text-destructive font-semibold">{t('admin.productForm.outOfStock')}</span>
                      )}
                    </div>

                    {/* Tags */}
                    {tagsArr.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tagsArr.slice(0, 5).map((tag) => (
                          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Image strip */}
                {form.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {form.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url}
                        alt={img.alt}
                        className={cn('h-12 w-12 rounded-lg object-cover flex-shrink-0 border-2', img.isMain ? 'border-primary' : 'border-border')}
                        onError={(e) => { e.target.src = 'https://placehold.co/48x48?text=img' }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}

// Small helper component for form fields
function Field({ label, error, children }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
