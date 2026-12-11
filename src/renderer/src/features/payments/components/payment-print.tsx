import { createPortal } from 'react-dom'

import type { PaymentDocumentProps } from '../types'
import { PaymentDocument } from './payment-document'

// The printed copy: placed directly in <body>, hidden on screen, shown only when printing (see index.css).
export function PaymentPrint(props: PaymentDocumentProps): React.ReactPortal {
  return createPortal(
    <div data-print className="hidden bg-background p-8 print:block">
      <PaymentDocument {...props} />
    </div>,
    document.body
  )
}
