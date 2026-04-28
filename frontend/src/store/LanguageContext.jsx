import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'

const LanguageContext = createContext(undefined)

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('language')
    return saved || 'en'
  })

  const [translations, setTranslations] = useState({})

  useEffect(() => {
    // Load translations
    const loadTranslations = async () => {
      try {
        const data = await import(`../i18n/${language}.json`)
        setTranslations(data.default)
      } catch (error) {
        console.error('Failed to load translations:', error)
      }
    }
    loadTranslations()
  }, [language])

  useEffect(() => {
    // Update HTML dir attribute for RTL support
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
    localStorage.setItem('language', language)
  }, [language])

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang)
  }, [])

  const t = useCallback((key, params = null) => {
    const value = key.split('.').reduce((obj, k) => obj?.[k], translations)
    if (value == null) return key
    if (typeof value !== 'string' || !params) return value
    return Object.entries(params).reduce(
      (acc, [paramKey, paramValue]) => acc.replace(new RegExp(`\\{\\{${paramKey}\\}\\}`, 'g'), String(paramValue)),
      value
    )
  }, [translations])

  const isRTL = language === 'ar'

  const value = useMemo(
    () => ({ language, setLanguage, t, isRTL }),
    [language, setLanguage, t, isRTL]
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
