import type { z } from 'zod'

import type { savePdfSchema } from './schema'

export type SavePdfInput = z.infer<typeof savePdfSchema>

export type SavePdfResult = {
  saved: boolean
  path?: string
}
