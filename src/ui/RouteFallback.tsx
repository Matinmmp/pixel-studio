import { useTranslation } from '../i18n'

export function RouteFallback() {
  const { t, language } = useTranslation()
  return <main className="grid min-h-dvh place-items-center bg-studio-bg p-6 text-studio-text" role="status" aria-live="polite" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'در حال بارگذاری پیکسل استودیو…' : 'Loading Pixel Studio…'}</title>
    <div className="flex items-center justify-center gap-3.5 rounded-2xl border border-studio-border bg-studio-surface px-[26px] py-[22px] text-studio-muted">
      <span className="size-5 rounded-full border-2 border-studio-border border-t-studio-purple motion-safe:animate-spin" aria-hidden="true" />
      <span>{t('routeLoading')}</span>
    </div>
  </main>
}
