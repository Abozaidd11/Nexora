import { Menu, Bell, Sun, Moon, Globe, LogOut, User } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { useTheme } from '@/store/ThemeContext'
import { useLanguage } from '@/store/LanguageContext'
import { cn } from '@/shared/utils/cn'

export default function Topbar({ onMenuToggle }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { language, setLanguage, t, isRTL } = useLanguage()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'AD'

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border/70 bg-card/80 px-4 backdrop-blur-xl sm:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
        <div className="hidden sm:flex flex-col">
          <span className="text-sm font-semibold text-foreground">{t('admin.adminPanel')}</span>
          <span className="text-xs text-muted-foreground">{t('app.name')}</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2" ref={dropdownRef}>
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Language toggle */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="Toggle language"
        >
          <Globe size={18} />
        </button>

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((s) => !s); setDropdownOpen(false) }}
            className="relative p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-destructive" />
          </button>
          {notifOpen && (
            <div
              className={cn(
                'absolute top-full z-[100] mt-2 w-72 rounded-xl border border-border bg-popover p-4 shadow-lg',
                'end-0'
              )}
            >
              <p className="mb-2 text-sm font-semibold text-foreground">{t('admin.notificationsTitle')}</p>
              <p className="py-4 text-center text-xs text-muted-foreground">{t('admin.noNotifications')}</p>
            </div>
          )}
        </div>

        {/* Avatar Dropdown */}
        <div className="relative">
          <button
            onClick={() => { setDropdownOpen((s) => !s); setNotifOpen(false) }}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-accent transition-colors"
          >
            <div className="w-8 h-8 overflow-hidden rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt={user?.name || 'Profile'} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="hidden flex-col items-start text-start md:flex">
              <span className="text-sm font-medium leading-none text-foreground">{user?.name || t('admin.roleAdmin')}</span>
              <span className="text-xs text-muted-foreground">
                {user?.role === 'admin' ? t('admin.roleAdmin') : (user?.role || '')}
              </span>
            </div>
          </button>

          {dropdownOpen && (
            <div
              className={cn(
                'absolute top-full z-[100] mt-2 w-52 overflow-hidden rounded-xl border border-border bg-popover shadow-lg',
                'end-0'
              )}
            >
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-medium text-foreground">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false)
                    navigate('/profile')
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm',
                    isRTL ? 'flex-row-reverse text-end' : 'text-start',
                    'text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <User size={14} className="shrink-0" />
                  {t('navigation.profile')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false)
                    logout()
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm',
                    isRTL ? 'flex-row-reverse text-end' : 'text-start',
                    'text-destructive transition-colors hover:bg-destructive/10'
                  )}
                >
                  <LogOut size={14} className="shrink-0" />
                  {t('auth.logout')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
