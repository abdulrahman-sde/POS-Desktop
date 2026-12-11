import { z } from 'zod'

export const savePdfSchema = z.object({
  fileName: z.string().trim().min(1, 'Enter a file name.').max(150, 'The file name is too long.')
})
