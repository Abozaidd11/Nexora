import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { Camera, Mail, User } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { useLanguage } from '@/store/LanguageContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'
import { Input } from '@/shared/components/ui/Input'

export default function Profile() {
  const { user, updateProfile, uploadAvatar } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ name: '', email: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
    })
  }, [user?.name, user?.email])

  const initials = user?.name
    ? user.name.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = t('profile.errors.name')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = t('profile.errors.email')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      await updateProfile({
        name: form.name,
        email: form.email,
      })
      toast.success(t('profile.saved'))
    } catch (err) {
      toast.error(err?.response?.data?.message || t('profile.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    try {
      await uploadAvatar(file)
      toast.success(t('profile.avatarSaved'))
    } catch (err) {
      toast.error(err?.response?.data?.message || t('profile.avatarFailed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary/80">{t('profile.badge')}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-foreground">{t('profile.title')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('profile.description')}</p>
      </div>

      <Card className="border-border/70 bg-card/80 shadow-xl backdrop-blur-xl">
        <CardHeader>
          <CardTitle>{t('profile.accountDetails')}</CardTitle>
          <CardDescription>{t('profile.accountDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-indigo-500 to-blue-500 text-primary-foreground shadow-lg">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt={user.name || 'Profile'} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-black">{initials}</div>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">{t('profile.photoTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('profile.photoDescription')}</p>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted">
                <Camera size={16} />
                {uploading ? t('profile.uploading') : t('profile.uploadPhoto')}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={uploading} />
              </label>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="name"
              name="name"
              label={t('profile.name')}
              value={form.name}
              onChange={handleChange}
              error={errors.name}
              autoComplete="name"
            />

            <Input
              id="email"
              name="email"
              type="email"
              label={t('profile.email')}
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              autoComplete="email"
            />

            <div className="grid gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 text-sm text-muted-foreground sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <User size={16} />
                <span>{t('profile.role')}: {user?.role || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <span>{user?.email || '-'}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={saving} className="rounded-xl bg-gradient-to-r from-primary via-indigo-500 to-blue-500 shadow-lg">
                {t('profile.save')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
