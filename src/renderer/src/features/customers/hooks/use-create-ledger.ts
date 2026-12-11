import { useState } from 'react'
import { toast } from 'sonner'

import { usePayments } from '@/features/payments/hooks/use-payments'
import { useOrders } from '@/features/sales/hooks/use-orders'
import { customerBalance } from '@/features/sales/utils'
import { formatDate, fromDateInput } from '@/lib/format'
import { useApiMutation } from '@/lib/use-api'
import { ledgerApi } from '../api/ledger.api'
import { LEDGER_PRESETS } from '../constants'
import type { Customer, LedgerPresetId, LedgerRange } from '../types'
import { buildStatement, presetRange } from '../utils'

// The Create ledger window: first pick the dates, then see the ledger, print it or save it as a PDF.
export function useCreateLedger(customer: Customer) {
  const { orders } = useOrders()
  const { payments } = usePayments()
  const [range, setRange] = useState<LedgerRange>(() =>
    presetRange('thisYear', customer, orders, payments)
  )
  const [error, setError] = useState('')
  const [printedAt, setPrintedAt] = useState<Date | null>(null) // set once the ledger is made

  const savePdf = useApiMutation(ledgerApi.savePdf, {
    onSuccess: (result) => {
      if (result.saved) toast.success('Ledger saved as PDF')
    },
    onError: (failure) => toast.error(failure.message)
  })

  const preset = LEDGER_PRESETS.find(({ id }) => {
    const r = presetRange(id, customer, orders, payments)
    return r.from === range.from && r.to === range.to
  })?.id

  const pickPreset = (id: LedgerPresetId): void => {
    setRange(presetRange(id, customer, orders, payments))
    setError('')
  }

  const setDate =
    (key: keyof LedgerRange) =>
    (event: React.ChangeEvent<HTMLInputElement>): void => {
      setRange((prev) => ({ ...prev, [key]: event.target.value }))
      setError('')
    }

  const create = (): void => {
    if (!range.from || !range.to) return setError('Pick both dates.')
    if (range.from > range.to) return setError('The From date must be before the To date.')
    setPrintedAt(new Date())
  }

  const statement = printedAt ? buildStatement(customer, orders, payments, range) : null
  const receivable = customerBalance(customer.id, orders, payments, customer.openingBalance)
  const period = `${formatDate(fromDateInput(range.from))} to ${formatDate(fromDateInput(range.to))}`

  return {
    range,
    preset,
    error,
    pickPreset,
    setDate,
    create,
    changeDates: () => setPrintedAt(null),
    statement,
    receivable,
    printedAt,
    period,
    saving: savePdf.isPending,
    saveAsPdf: () => savePdf.mutate({ fileName: `Ledger ${customer.name} ${period}` })
  }
}
