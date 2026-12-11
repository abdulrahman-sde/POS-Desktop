import { app, BrowserWindow, dialog } from 'electron'
import { writeFile } from 'fs/promises'
import { join } from 'path'

import { savePdfSchema } from '@shared/print/schema'
import type { SavePdfResult } from '@shared/print/types'
import { handle, UserError } from '../lib/ipc'

// Characters Windows does not allow in a file name.
const NOT_ALLOWED = /[\\/:*?"<>|]/g

export function registerPrintIpc(): void {
  // Saves what the screen would print (its print layout, not the app around it) as a PDF file.
  handle('print:savePdf', savePdfSchema, async ({ fileName }): Promise<SavePdfResult> => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) throw new UserError('Open the app window and try again.')

    const chosen = await dialog.showSaveDialog(window, {
      title: 'Save as PDF',
      defaultPath: join(app.getPath('documents'), `${fileName.replace(NOT_ALLOWED, '-')}.pdf`),
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    if (chosen.canceled || !chosen.filePath) return { saved: false }

    const pdf = await window.webContents.printToPDF({
      printBackground: true,
      preferCSSPageSize: true // the page size, margins and page numbers come from @page in index.css
    })
    await writeFile(chosen.filePath, pdf)
    return { saved: true, path: chosen.filePath }
  })
}
