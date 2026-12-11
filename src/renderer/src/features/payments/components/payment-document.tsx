import { paymentMethodLabels } from '@/features/sales/types'
import { BalanceAmount } from '@/components/shared/balance-amount'
import { formatCurrency, formatDate } from '@/lib/format'
import type { PaymentDocumentProps } from '../types'

// The payment receipt. It is shown in the window and printed from the same component.
export function PaymentDocument({
  payment,
  customer,
  owedBefore,
  owedAfter,
  settings
}: PaymentDocumentProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-6 text-sm text-foreground">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
        <div>
          <p className="text-xl">{settings.shopName}</p>
          <p className="text-muted-foreground">{settings.address}</p>
          <p className="text-muted-foreground">{settings.phone}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-xl">Payment receipt</p>
          <p className="text-muted-foreground">{formatDate(payment.date)}</p>
        </div>
      </div>

      <div>
        <p className="text-xs text-muted-foreground">Received from</p>
        <p>{customer?.name ?? 'Customer'}</p>
        {customer?.phone ? <p className="text-muted-foreground">{customer.phone}</p> : null}
        {customer?.address ? <p className="text-muted-foreground">{customer.address}</p> : null}
      </div>

      <div className="flex flex-col gap-1 border-y py-4">
        <p className="text-xs text-muted-foreground">Money received</p>
        <p className="text-2xl text-success">{formatCurrency(payment.amount)}</p>
        <p className="text-muted-foreground">
          {paymentMethodLabels[payment.method]}
          {payment.note ? ` · ${payment.note}` : ''}
        </p>
      </div>

      <div className="ml-auto flex w-full flex-col gap-1 sm:w-72">
        <div className="flex justify-between text-muted-foreground">
          <span>Owed before this payment</span>
          <span>{formatCurrency(owedBefore)}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Money received</span>
          <span>-{formatCurrency(payment.amount)}</span>
        </div>
        <div className="flex justify-between border-t pt-1 text-base">
          <span>Remaining to pay</span>
          <BalanceAmount amount={owedAfter} />
        </div>
      </div>

      <p className="border-t pt-3 text-center text-xs text-muted-foreground">
        {settings.invoiceNote}
      </p>
    </div>
  )
}
