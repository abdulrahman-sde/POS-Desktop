import { Chat } from 'reicon-react'
import { toast } from 'sonner'

import { useSettings } from '@/features/settings/hooks/use-settings'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { openWhatsApp, toWhatsAppNumber } from '@/lib/whatsapp'
import { WhatsAppIcon } from './whatsapp-icon'

const NO_NUMBER = 'No phone number saved for this customer'

type WhatsAppButtonProps = {
  phone: string | undefined
  message: string
  label?: string
  variant?: 'default' | 'outline' | 'secondary' | 'success'
  iconOnly?: boolean // a square button with the WhatsApp logo; the label shows when you hover it
}

export function WhatsAppButton({
  phone,
  message,
  label = 'Send on WhatsApp',
  variant = 'success',
  iconOnly = false
}: WhatsAppButtonProps): React.JSX.Element {
  const { settings } = useSettings()
  const hasNumber = Boolean(phone && toWhatsAppNumber(phone, settings.countryCode))
  const send = (): void => {
    if (phone && openWhatsApp(phone, settings.countryCode, message)) {
      toast.success('WhatsApp opened with the message ready to send')
    }
  }

  if (iconOnly) {
    return (
      <Tooltip>
        {/* A disabled button gets no mouse events, so the hover text sits on a wrapper. */}
        <TooltipTrigger render={<span className="inline-flex" />}>
          <Button
            variant="outline"
            size="icon"
            aria-label={label}
            disabled={!hasNumber}
            onClick={send}
          >
            <WhatsAppIcon className="text-success" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{hasNumber ? label : NO_NUMBER}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Button
      variant={variant}
      disabled={!hasNumber}
      title={hasNumber ? undefined : NO_NUMBER}
      onClick={send}
    >
      <Chat data-icon="inline-start" />
      {label}
    </Button>
  )
}
