import type { SavePdfInput } from '@shared/print/types'

export const ledgerApi = {
  savePdf: (input: SavePdfInput) => window.api.print.savePdf(input)
}
