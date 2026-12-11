import { createPortal } from 'react-dom'

import type { LedgerDocumentProps } from '../types'
import { LedgerDocument } from './ledger-document'

// The copy that is printed or saved as a PDF. It sits directly in <body>, hidden on screen; the print rules
// in index.css hide everything else and give it A4 pages with "Page 1 of 2" at the bottom.
export function LedgerPrint(props: LedgerDocumentProps): React.ReactPortal {
  return createPortal(
    <div data-print data-print-page="ledger" className="hidden bg-background print:block">
      <LedgerDocument {...props} />
    </div>,
    document.body
  )
}
