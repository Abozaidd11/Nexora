import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Mail } from 'lucide-react'
import { AuthCard } from '../components/AuthCard'
import { Input } from '@/shared/components/ui/Input'
import { Button } from '@/shared/components/ui/Button'
import { authApi } from '../services/auth.api'
import { authValidation } from '../validation/auth.schema'
import { useLanguage } from '@/store/LanguageContext'

export default function ForgotPassword() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const emailError = authValidation.email(email)
    if (emailError) {
      setError(emailError)
      return
    }
    setIsLoading(true)
    try {
      await authApi.forgotPassword({ email })
      setSent(true)
      toast.success('Reset link sent to your email')
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to send reset link'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthCard>
      {sent ? (
        <div className="text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <Mail className="w-7 h-7 text-green-600 dark:text-green-400" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">Check your inbox</h2>
            <p className="text-sm text-muted-foreground">
              We sent a password reset link to <strong>{email}</strong>
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Didn&apos;t receive it?{' '}
            <button
              onClick={() => { setSent(false) }}
              className="text-primary hover:underline underline-offset-4"
            >
              Try again
            </button>
          </p>
          <Link to="/login" className="flex items-center justify-center gap-1 text-sm text-primary hover:underline underline-offset-4">
            <ArrowLeft size={14} /> Back to login
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground">{t('auth.forgotPassword')}</h1>
            <p className="text-sm text-muted-foreground">
              Enter your email and we&apos;ll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              id="email"
              type="email"
              label={t('auth.email')}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(null) }}
              error={error}
              autoComplete="email"
            />
            <Button type="submit" className="w-full rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg" isLoading={isLoading}>
              Send Reset Link
            </Button>
          </form>

          <Link
            to="/login"
            className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={14} /> Back to login
          </Link>
        </>
      )}
    </AuthCard>
  )
}
