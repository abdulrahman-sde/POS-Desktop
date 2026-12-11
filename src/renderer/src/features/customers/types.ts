import type { Customer } from '@shared/customers/types'
import type { ShopSettings } from '@/features/settings/types'

export type { Customer }

export type CustomersResult = {
  customers: Customer[]
  allCustomers: Customer[]
  isLoading: boolean
}

export type CustomerRow = {
  customer: Customer
  balance: number
  orderCount: number
  lastOrderAt: string | null
}

export type CustomerFormFields = {
  name: string
  phone: string
  address: string
  notes: string
  openingBalance: string
}

export type CustomerFormErrors = Record<string, string>

export type CustomerFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer?: Customer
  onSaved?: (customer: Customer) => void
  onDelete?: () => void // shown only when editing: a quiet Delete at the bottom left of the dialog
}

export type CustomerFormProps = {
  customer?: Customer
  onSaved?: (customer: Customer) => void
  onDelete?: () => void
  onDone: () => void
}

export type CustomerDeleteDialogProps = {
  customer: Customer
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export type LedgerPresetId = 'thisMonth' | 'lastMonth' | 'thisYear' | 'all'

export type LedgerRange = {
  from: string // yyyy-MM-dd, as a date box gives it
  to: string
}

// One line of the ledger: an invoice (bill, and money received when buying) or a later payment.
export type LedgerLine = {
  id: string
  date: string
  title: string
  details: string[] // the invoice's items ("LCD Vivo Y20, 1 @ 1,650 = 1,650"), or a payment's note
  bill: number
  received: number
  balance: number // what he owed after this line
}

export type LedgerStatement = {
  range: LedgerRange
  previousBalance: number // what he owed before the From date
  lines: LedgerLine[] // oldest first
  totalBill: number
  totalReceived: number
  balanceCarriedForward: number // what he owed at the end of the To date
}

export type CreateLedgerDialogProps = {
  customer: Customer
  open: boolean
  onOpenChange: (open: boolean) => void
}

export type LedgerBodyProps = {
  customer: Customer
  onClose: () => void
}

export type LedgerDocumentProps = {
  customer: Customer
  statement: LedgerStatement
  receivable: number // what he owes today, whatever the dates
  printedAt: Date
  settings: ShopSettings
}
