import type { Payment } from '@shared/payments/types'
import type { Customer } from '@/features/customers/types'
import type { PaymentMethod } from '@/features/sales/types'
import type { ShopSettings } from '@/features/settings/types'

export type { Payment }

export type PaymentsResult = {
  payments: Payment[]
  isLoading: boolean
}

export type PaymentFormFields = {
  customerId: string
  amount: string
  method: PaymentMethod
  note: string
}

export type RecordPaymentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId?: string
}

export type PaymentFormProps = {
  customerId?: string
  onDone: () => void
}

export type PaymentDialogProps = {
  paymentId: string | null // the dialog is open while this is set
  onClose: () => void
}

export type PaymentBodyProps = {
  paymentId: string
  onClose: () => void
}

export type PaymentDocumentProps = {
  payment: Payment
  customer: Customer | undefined
  owedBefore: number
  owedAfter: number
  settings: ShopSettings
}
