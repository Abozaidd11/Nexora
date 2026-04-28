import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { CheckCircle } from 'lucide-react'
import { AuthCard } from '../components/AuthCard'
import { PasswordInput } from '../components/PasswordInput'
import { Button } from '@/shared/components/ui/Button'
import { authApi } from '../services/auth.api'
import { authValidation } from '../validation/auth.schema'
import { useLanguage } from '@/store/LanguageContext'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = authValidation.validateResetPassword(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setIsLoading(true)
    try {
      await authApi.resetPassword({ token, password: form.password })
      setSuccess(true)
      toast.success('Password reset successfully!')
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      const message = err?.response?.data?.message || 'Reset failed. Link may have expired.'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard>
      {success ? (
        <div className="text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <CheckCircle className="w-7 h-7 text-green-600 dark:text-green-400" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">Password Updated</h2>
            <p className="text-sm text-muted-foreground">Redirecting you to login…</p>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground">{t('auth.resetPassword')}</h1>
            <p className="text-sm text-muted-foreground">Choose a new password for your account.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">New Password</label>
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
              <label className="text-sm font-medium text-foreground">Confirm New Password</label>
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
              Reset Password
            </Button>
          </form>

          <Link
            to="/login"
            className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to login
          </Link>
        </>
      )}
    </AuthCard>
  )
}
