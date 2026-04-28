import { cn } from '@/shared/utils/cn'
import { useLanguage } from '@/store/LanguageContext'
import { Button } from '@/shared/components/ui/Button'

export function AuthCard({ children, className }) {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-primary/[0.07] to-blue-500/[0.12] p-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-blue-500/15 blur-3xl" />
      </div>
      {/* Language toggle */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
        className="absolute top-4 right-4 z-10 rounded-full border-border/70 bg-card/80 backdrop-blur-md shadow-lg"
        aria-label="Toggle language"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
        {language === 'en' ? 'العربية' : 'English'}
      </Button>
      <div className={cn(
        'relative z-0 w-full max-w-md rounded-2xl border border-border/70 bg-card/80 p-8 shadow-2xl shadow-black/10 backdrop-blur-xl space-y-6',
        'dark:shadow-black/30',
        className
      )}>
        {/* Logo */}
        <div className="flex flex-col items-center gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-indigo-500 to-blue-500 flex items-center justify-center shadow-lg">
              <span className="text-primary-foreground font-black text-sm">N</span>
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-transparent">Nexora</span>
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}
