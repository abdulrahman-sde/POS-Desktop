import { useState } from 'react'
import { Receipt } from 'reicon-react'

import { useInvoices } from '@/features/sales/hooks/use-invoices'
import { PaymentDialog } from '@/features/payments/components/payment-dialog'
import { useInvoiceViewer } from '@/app/providers/invoice-viewer-context'
import { BalanceAmount } from '@/components/shared/balance-amount'
import { EmptyState } from '@/components/shared/empty-state'
import { InvoiceStatusBadge } from '@/components/shared/invoice-status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/format'
import type { LedgerEntry } from '../utils'

const kindBadge = {
  invoice: { label: 'Invoice', variant: 'info' },
  payment: { label: 'Payment', variant: 'success' },
  opening: { label: 'From before', variant: 'secondary' }
} as const

export function CustomerLedgerTable({ entries }: { entries: LedgerEntry[] }): React.JSX.Element {
  const invoices = useInvoices()
  const { openInvoice } = useInvoiceViewer()
  const [paymentId, setPaymentId] = useState<string | null>(null)

  return (
    <Card className="gap-0 px-3 py-1">
      {entries.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Nothing here yet"
          description="Invoices and payments will show up here."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead className="hidden sm:table-cell">Type</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="text-right">Bill</TableHead>
              <TableHead className="text-right">Money received</TableHead>
              <TableHead className="text-right">Total owed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => {
              const status = entry.orderId ? invoices.get(entry.orderId)?.status : undefined
              return (
                <TableRow key={entry.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {entry.date ? formatDate(entry.date) : '-'}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={kindBadge[entry.kind].variant}>
                      {kindBadge[entry.kind].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="flex flex-wrap items-center gap-2">
                        {entry.kind !== 'opening' ? (
                          <Button
                            variant="link"
                            className="h-auto p-0 text-left whitespace-normal text-foreground"
                            onClick={() =>
                              entry.orderId ? openInvoice(entry.orderId) : setPaymentId(entry.id)
                            }
                          >
                            {entry.description}
                          </Button>
                        ) : (
                          entry.description
                        )}
                        {status ? <InvoiceStatusBadge status={status} /> : null}
                      </span>
                      <span className="text-xs text-muted-foreground">{entry.detail}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {entry.bill > 0 ? formatCurrency(entry.bill) : ''}
                  </TableCell>
                  <TableCell className="text-right text-success">
                    {entry.received > 0 ? formatCurrency(entry.received) : ''}
                  </TableCell>
                  <TableCell className="text-right">
                    <BalanceAmount amount={entry.totalOwed} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
      <PaymentDialog paymentId={paymentId} onClose={() => setPaymentId(null)} />
    </Card>
  )
}
