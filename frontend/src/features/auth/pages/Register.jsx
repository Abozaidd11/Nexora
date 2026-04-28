import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { AuthCard } from '../components/AuthCard'
import { PasswordInput } from '../components/PasswordInput'
import { Input } from '@/shared/components/ui/Input'
import { Button } from '@/shared/components/ui/Button'
import { useAuth } from '../AuthContext'
import { authValidation } from '../validation/auth.schema'
import { useLanguage } from '@/store/LanguageContext'

export default function Register() {
  const { register } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = authValidation.validateRegister(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setIsLoading(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password })
      toast.success('Account created successfully!')
    } catch (err) {
      const message = err?.response?.data?.message || 'Registration failed. Please try again.'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">{t('auth.register')}</h1>
        <p className="text-sm text-muted-foreground">Create your Nexora Commerce account</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="name"
          name="name"
          label={t('auth.name')}
          placeholder="John Doe"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />

        <Input
          id="email"
          name="email"
          type="email"
          label={t('auth.email')}
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">{t('auth.password')}</label>
          <PasswordInput
            name="password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">{t('auth.confirmPassword')}</label>
          <PasswordInput
            name="confirmPassword"
            placeholder="Repeat password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
        </div>

        <Button type="submit" className="w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg" isLoading={isLoading}>
          {t('auth.signUp')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="text-primary font-medium hover:underline underline-offset-4">
          {t('auth.signIn')}
        </Link>
      </p>
    </AuthCard>
  )
}
