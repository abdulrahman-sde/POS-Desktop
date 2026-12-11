import { Printer } from 'reicon-react'

import { buildLedger } from '@/features/customers/utils'
import { useCustomers } from '@/features/customers/hooks/use-customers'
import { useOrders } from '@/features/sales/hooks/use-orders'
import { useSettings } from '@/features/settings/hooks/use-settings'
import { WhatsAppButton } from '@/components/shared/whatsapp-button'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { usePayments } from '../hooks/use-payments'
import type { PaymentBodyProps, PaymentDialogProps } from '../types'
import { buildPaymentMessage } from '../utils'
import { PaymentDocument } from './payment-document'
import { PaymentPrint } from './payment-print'

export function PaymentDialog({ paymentId, onClose }: PaymentDialogProps): React.JSX.Element {
  return (
    <Dialog open={paymentId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-11/12 flex-col sm:max-w-2xl">
        {paymentId ? <PaymentBody paymentId={paymentId} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function PaymentBody({ paymentId, onClose }: PaymentBodyProps): React.JSX.Element {
  const { settings } = useSettings()
  const { payments } = usePayments()
  const { orders } = useOrders()
  const { allCustomers } = useCustomers()

  const payment = payments.find((item) => item.id === paymentId)
  if (!payment) {
    return (
      <DialogHeader>
        <DialogTitle>Payment not found</DialogTitle>
        <DialogDescription>This payment no longer exists.</DialogDescription>
      </DialogHeader>
    )
  }

  const customer = allCustomers.find((item) => item.id === payment.customerId)
  const line = customer
    ? buildLedger(customer.id, orders, payments, customer.openingBalance).find(
        (entry) => entry.id === payment.id
      )
    : undefined
  const owedAfter = line?.totalOwed ?? 0
  const documentProps = {
    payment,
    customer,
    owedBefore: owedAfter + payment.amount,
    owedAfter,
    settings
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Payment receipt</DialogTitle>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-background p-4 sm:p-6">
        <PaymentDocument {...documentProps} />
      </div>

      <DialogFooter className="sm:flex-wrap">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer data-icon="inline-start" />
          Print
        </Button>
        <WhatsAppButton
          phone={customer?.phone}
          message={buildPaymentMessage(payment, customer, owedAfter, settings)}
        />
      </DialogFooter>

      <PaymentPrint {...documentProps} />
    </>
  )
}
