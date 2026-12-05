import { useFormStatus } from 'react-dom'
import { useTranslation } from '../../i18n'
import { Button, type ButtonProps } from './Button'

type Props = ButtonProps & { pendingLabel?: string }

export function SubmitButton({ children, pendingLabel, type = 'submit', disabled, ...props }: Props) {
  const { pending } = useFormStatus()
  const { t } = useTranslation()
  return <Button {...props} type={type} disabled={pending || disabled} aria-busy={pending || undefined}>
    {pending ? pendingLabel ?? t('processing') : children}
  </Button>
}
