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

export default function Login() {
  const { login } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = authValidation.validateLogin(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setIsLoading(true)
    try {
      await login({ email: form.email, password: form.password, rememberMe: form.rememberMe })
      toast.success('Welcome back!')
    } catch (err) {
      const message = err?.response?.data?.message || 'Invalid credentials'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">{t('auth.login')}</h1>
        <p className="text-sm text-muted-foreground">Enter your credentials to access your account</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="current-password"
          />
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              name="rememberMe"
              checked={form.rememberMe}
              onChange={handleChange}
              className="w-4 h-4 rounded border-input accent-primary"
            />
            <span className="text-sm text-muted-foreground">{t('auth.rememberMe')}</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-primary hover:underline underline-offset-4">
            {t('auth.forgotPassword')}
          </Link>
        </div>

        <Button type="submit" className="w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg" isLoading={isLoading}>
          {t('auth.signIn')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="text-primary font-medium hover:underline underline-offset-4">
          {t('auth.signUp')}
        </Link>
      </p>
    </AuthCard>
  )
}
