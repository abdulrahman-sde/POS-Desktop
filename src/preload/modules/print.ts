import type { SavePdfInput, SavePdfResult } from '@shared/print/types'
import { call } from './call'

export const printPreload = {
  savePdf: (input: SavePdfInput) => call<SavePdfResult>('print:savePdf', input)
}
