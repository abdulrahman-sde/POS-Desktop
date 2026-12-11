import { AngleLeft, DocumentDownload, Printer } from 'reicon-react'

import { useSettings } from '@/features/settings/hooks/use-settings'
import { FormField } from '@/components/shared/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { LEDGER_PRESETS } from '../constants'
import { useCreateLedger } from '../hooks/use-create-ledger'
import type { CreateLedgerDialogProps, LedgerBodyProps } from '../types'
import { LedgerDocument } from './ledger-document'
import { LedgerPrint } from './ledger-print'

export function CreateLedgerDialog({
  customer,
  open,
  onOpenChange
}: CreateLedgerDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Mounted only while open, so it starts again from the dates each time. */}
      {open ? <LedgerBody customer={customer} onClose={() => onOpenChange(false)} /> : null}
    </Dialog>
  )
}

function LedgerBody({ customer, onClose }: LedgerBodyProps): React.JSX.Element {
  const { settings } = useSettings()
  const ledger = useCreateLedger(customer)

  if (ledger.statement && ledger.printedAt) {
    const documentProps = {
      customer,
      statement: ledger.statement,
      receivable: ledger.receivable,
      printedAt: ledger.printedAt,
      settings
    }
    return (
      <DialogContent className="flex max-h-11/12 flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Ledger</DialogTitle>
          <DialogDescription>{ledger.period}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-background p-4 sm:p-6">
          <LedgerDocument {...documentProps} />
        </div>

        <DialogFooter className="sm:flex-wrap sm:justify-between">
          <Button variant="outline" onClick={ledger.changeDates}>
            <AngleLeft data-icon="inline-start" />
            Change dates
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer data-icon="inline-start" />
              Print
            </Button>
            <Button onClick={ledger.saveAsPdf} disabled={ledger.saving}>
              <DocumentDownload data-icon="inline-start" />
              Save as PDF
            </Button>
          </div>
        </DialogFooter>

        <LedgerPrint {...documentProps} />
      </DialogContent>
    )
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Create ledger</DialogTitle>
      </DialogHeader>

      <div className="flex flex-wrap gap-2">
        {LEDGER_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            size="sm"
            variant={ledger.preset === preset.id ? 'secondary' : 'outline'}
            onClick={() => ledger.pickPreset(preset.id)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="From" htmlFor="ledger-from">
          <Input
            id="ledger-from"
            type="date"
            value={ledger.range.from}
            max={ledger.range.to || undefined}
            onChange={ledger.setDate('from')}
          />
        </FormField>
        <FormField label="To" htmlFor="ledger-to">
          <Input
            id="ledger-to"
            type="date"
            value={ledger.range.to}
            min={ledger.range.from || undefined}
            onChange={ledger.setDate('to')}
          />
        </FormField>
      </div>
      {ledger.error ? <p className="text-xs text-destructive">{ledger.error}</p> : null}

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={ledger.create}>Create ledger</Button>
      </DialogFooter>
    </DialogContent>
  )
}
