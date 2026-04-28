import { Settings as SettingsIcon } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/Card'
import { useLanguage } from '@/store/LanguageContext'

export default function Settings() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">{t('admin.settings')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('admin.settingsDescription')}</p>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <SettingsIcon size={20} />
          </div>
          <div>
            <CardTitle className="text-lg">{t('admin.settings')}</CardTitle>
            <CardDescription>{t('admin.settingsDescription')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {t('admin.settingsPlaceholder')}
        </CardContent>
      </Card>
    </div>
  )
}
