import { useTranslation, type TranslationKey } from '../../i18n'

interface Props { helpKey: TranslationKey }

export function HelpTooltip({ helpKey }: Props) {
  const { t, language } = useTranslation()
  return (
    <span className={`help-wrap ${language === 'fa' ? 'tooltip-rtl' : 'tooltip-ltr'}`}>
      <button className="help-button" type="button" aria-label={t('help')}>?</button>
      <span className="help-popover" role="tooltip">{t(helpKey)}</span>
    </span>
  )
}
