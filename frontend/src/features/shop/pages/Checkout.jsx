import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, Package, MapPin } from 'lucide-react'
import { useCart } from '@/features/shop/CartContext'
import { toast } from 'react-hot-toast'
import axios from '@/services/api'
import { useLanguage } from '@/store/LanguageContext'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'

// Defined OUTSIDE Checkout so React doesn't remount it on every state change
function Field({ label, field, placeholder, type = 'text', className = '', form, errors, onChange, onBlur }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-foreground mb-1">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={form[field]}
        onChange={onChange}
        onBlur={onBlur}
        name={field}
        className={`w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 ${errors[field] ? 'border-destructive' : 'border-border'}`}
      />
      {errors[field] && <p className="text-xs text-destructive mt-1">{errors[field]}</p>}
    </div>
  )
}

export default function Checkout() {
  const { items, subtotal, tax, total, clearCart } = useCart()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [step, setStep] = useState('form')
  const [loading, setLoading] = useState(false)
  const formik = useFormik({
    initialValues: {
      fullName: '',
      email: '',
      address: '',
      city: '',
      zip: '',
      country: '',
    },
    validationSchema: Yup.object({
      fullName: Yup.string().trim().required('Full name is required'),
      email: Yup.string().email('Valid email is required').required('Valid email is required'),
      address: Yup.string().trim().required('Address is required'),
      city: Yup.string().trim().required('City is required'),
      zip: Yup.string().trim().required('ZIP code is required'),
      country: Yup.string().trim().required('Country is required'),
    }),
    onSubmit: async (values) => {
      setLoading(true)
      try {
        await axios.post('/orders', {
          items: items.map((i) => ({ product: i.id, quantity: i.quantity, price: i.price })),
          shippingAddress: {
            fullName: values.fullName,
            address: values.address,
            city: values.city,
            zip: values.zip,
            country: values.country,
          },
          paymentMethod: 'cod',
          total,
        })
        clearCart()
        setStep('success')
      } catch (err) {
        const message = err?.response?.data?.message ?? ''
        if (message.includes('Insufficient stock') || message.includes('out of stock')) {
          toast.error(t('checkout.stockError'))
        } else {
          toast.error(message || t('checkout.genericError'))
        }
      } finally {
        setLoading(false)
      }
    },
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    formik.handleSubmit(e)
  }

  if (step === 'success') {
    return (
      <div className="max-w-lg mx-auto px-4 py-32 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400/20 to-primary/20">
          <CheckCircle size={40} className="text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-3xl font-extrabold text-foreground mb-2">{t('checkout.successTitle')}</h2>
        <p className="text-muted-foreground mb-8">{t('checkout.successMessage')}</p>
        <Button onClick={() => navigate('/')} size="lg" className="rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg">
          {t('checkout.returnHome')}
        </Button>
      </div>
    )
  }

  const shipping = subtotal >= 50 ? 0 : 5.99
  const finalTotal = total + shipping
  const errors = Object.fromEntries(
    Object.entries(formik.errors).filter(([key]) => formik.touched[key])
  )
  const fieldProps = { form: formik.values, errors, onChange: formik.handleChange, onBlur: formik.handleBlur }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary/80">Secure Purchase</p>
        <h1 className="text-3xl font-extrabold text-foreground">{t('checkout.title')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping */}
          <Card className="border-border/70 bg-card/75 shadow-xl backdrop-blur-xl">
            <CardContent className="space-y-4 p-6">
            <div className="flex items-center gap-2 mb-2">
              <MapPin size={18} className="text-primary" />
              <h2 className="font-bold text-foreground">{t('checkout.shippingAddress')}</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field {...fieldProps} label={t('checkout.fullName')} field="fullName" placeholder="John Doe" className="col-span-2" />
              <Field {...fieldProps} label={t('checkout.email')} field="email" placeholder="john@example.com" type="email" className="col-span-2" />
              <Field {...fieldProps} label={t('checkout.address')} field="address" placeholder="123 Main Street" className="col-span-2" />
              <Field {...fieldProps} label={t('checkout.city')} field="city" placeholder="New York" />
              <Field {...fieldProps} label={t('checkout.zipCode')} field="zip" placeholder="10001" />
              <Field {...fieldProps} label={t('checkout.country')} field="country" placeholder="United States" className="col-span-2" />
            </div>
            </CardContent>
          </Card>

          {/* Cash on Delivery */}
          <Card className="border-border/70 bg-card/75 shadow-xl backdrop-blur-xl">
            <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package size={18} className="text-primary" />
              <h2 className="font-bold text-foreground">{t('checkout.paymentMethod')}</h2>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-gradient-to-r from-primary/10 to-blue-500/10 p-4">
              <div className="w-4 h-4 rounded-full bg-primary flex-shrink-0 ring-2 ring-primary/30" />
              <div>
                <p className="font-semibold text-foreground text-sm">{t('checkout.cashOnDelivery')}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t('checkout.cashOnDeliveryNote')}</p>
              </div>
            </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Summary */}
        <Card className="h-fit border-border/70 bg-gradient-to-br from-card via-card to-primary/5 shadow-2xl">
          <CardContent className="space-y-4 p-6">
          <h2 className="font-bold text-foreground">{t('checkout.orderSummary')}</h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground truncate max-w-[60%]">{item.name} ×{item.quantity}</span>
                <span className="font-medium text-foreground">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>{t('checkout.subtotal')}</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>{t('checkout.tax')}</span><span>${tax.toFixed(2)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>{t('checkout.shipping')}</span><span>{shipping === 0 ? t('checkout.free') : `$${shipping.toFixed(2)}`}</span></div>
          </div>
          <div className="border-t border-border pt-3 flex justify-between font-bold text-foreground">
            <span>{t('checkout.total')}</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>
          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 py-3 font-semibold text-primary-foreground shadow-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t('checkout.processing') : t('checkout.placeOrder')}
          </button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
