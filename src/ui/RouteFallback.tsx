import { useTranslation } from '../i18n'

export function RouteFallback() {
  const { t, language } = useTranslation()
  return <main className="route-state" role="status" aria-live="polite" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'در حال بارگذاری پیکسل استودیو…' : 'Loading Pixel Studio…'}</title>
    <div className="route-loading-card">
      <span className="route-spinner" aria-hidden="true" />
      <span>{t('routeLoading')}</span>
    </div>
  </main>
}
