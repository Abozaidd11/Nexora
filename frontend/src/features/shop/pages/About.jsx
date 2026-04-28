import { Link } from 'react-router-dom'
import { ShieldCheck, Truck, RotateCcw, Star, Users, Package, Globe } from 'lucide-react'
import { useLanguage } from '@/store/LanguageContext'
import { Card, CardContent } from '@/shared/components/ui/Card'
import { Button } from '@/shared/components/ui/Button'
import { Badge } from '@/shared/components/ui/Badge'

export default function About() {
  const { t } = useLanguage()

  const STATS = [
    { icon: Users, value: '50K+', label: t('about.stats.happyCustomers') },
    { icon: Package, value: '10K+', label: t('about.stats.products') },
    { icon: Globe, value: '50+', label: t('about.stats.countries') },
    { icon: Star, value: '4.9', label: t('about.stats.avgRating') },
  ]

  const VALUES = [
    { icon: ShieldCheck, title: t('about.values.trust'), desc: t('about.values.trustDesc') },
    { icon: Truck, title: t('about.values.delivery'), desc: t('about.values.deliveryDesc') },
    { icon: RotateCcw, title: t('about.values.returns'), desc: t('about.values.returnsDesc') },
  ]

  const TEAM = [
    { name: 'Alex Johnson', role: 'CEO & Founder', initials: 'AJ' },
    { name: 'Maria Garcia', role: 'Head of Design', initials: 'MG' },
    { name: 'Sam Chen', role: 'Lead Engineer', initials: 'SC' },
  ]

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-10 left-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 right-0 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
      </div>
      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-5">
          <Badge variant="secondary">Built for premium commerce</Badge>
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground">
            {t('about.heroTitle')}{' '}
            <span className="bg-gradient-to-r from-primary via-indigo-500 to-blue-500 bg-clip-text text-transparent">Nexora</span>
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {t('about.heroSubtitle')}
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-muted/30 py-12 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map(({ icon: Icon, value, label }) => (
              <Card key={label} className="border-border/70 bg-card/70 shadow-lg backdrop-blur-xl">
                <CardContent className="space-y-2 p-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center mx-auto">
                  <Icon size={22} className="text-primary" />
                </div>
                <p className="text-3xl font-extrabold text-foreground">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-6">{t('about.missionTitle')}</h2>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {t('about.missionText')}
        </p>
      </section>

      {/* Values */}
      <section className="bg-muted/30 border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">{t('about.valuesTitle')}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="border-border/70 bg-card/75 shadow-xl backdrop-blur-xl">
                <CardContent className="space-y-3 p-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center">
                  <Icon size={22} className="text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">{t('about.teamTitle')}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {TEAM.map(({ name, role, initials }) => (
            <Card key={name} className="border-border/70 bg-card/75 shadow-xl backdrop-blur-xl">
              <CardContent className="space-y-3 p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary via-indigo-500 to-blue-500 flex items-center justify-center mx-auto text-white text-2xl font-extrabold shadow-lg">
                {initials}
              </div>
              <h3 className="font-bold text-foreground">{name}</h3>
              <p className="text-sm text-muted-foreground">{role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-blue-500 py-16 text-center">
        <div className="max-w-2xl mx-auto px-4 space-y-5">
          <h2 className="text-3xl font-extrabold text-white">{t('about.cta.title')}</h2>
          <p className="text-white/80 text-lg">{t('about.cta.subtitle')}</p>
          <Button asChild size="lg" className="rounded-xl bg-white text-primary hover:bg-white/90">
            <Link to="/shop">{t('about.cta.button')}</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
