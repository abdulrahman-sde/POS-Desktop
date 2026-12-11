import { format } from 'date-fns'

import { Logo } from '@/components/layout/logo'
import { BalanceAmount } from '@/components/shared/balance-amount'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { formatAmount, formatDate, fromDateInput } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { LedgerDocumentProps } from '../types'

const cell = 'border border-foreground/10 px-2.5 py-2 align-top'
const head = 'border border-foreground/10 bg-card px-2.5'
const band = 'bg-card hover:bg-card'

// The ledger itself. It is shown in the window and printed (or saved as a PDF) from the same component.
export function LedgerDocument({
  customer,
  statement,
  receivable,
  printedAt,
  settings
}: LedgerDocumentProps): React.JSX.Element {
  const from = formatDate(fromDateInput(statement.range.from))
  const to = formatDate(fromDateInput(statement.range.to))

  return (
    <div className="flex flex-col gap-5 text-sm text-foreground">
      <div className="flex flex-col gap-3 border-b border-foreground/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="size-11" />
          <div>
            <p className="text-xl">{settings.shopName}</p>
            {settings.address ? <p className="text-muted-foreground">{settings.address}</p> : null}
            {settings.phone ? <p className="text-muted-foreground">{settings.phone}</p> : null}
          </div>
        </div>
        <div className="sm:text-right">
          <p>
            {from} – {to}
          </p>
          <p className="text-xs text-muted-foreground">
            Printed on {format(printedAt, 'dd MMM yyyy, h:mm a')}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p>
            <span className="text-muted-foreground">Customer: </span>
            {customer.name}
          </p>
          {customer.address ? <p className="text-muted-foreground">{customer.address}</p> : null}
          {customer.phone ? <p className="text-muted-foreground">{customer.phone}</p> : null}
        </div>
        <p>
          <span className="text-muted-foreground">Receivable Amt: </span>
          <BalanceAmount amount={receivable} />
        </p>
      </div>

      <Table className="border-collapse">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(head, 'w-px')}>Date</TableHead>
            <TableHead className={head}>Details</TableHead>
            <TableHead className={cn(head, 'text-right')}>Bill</TableHead>
            <TableHead className={cn(head, 'text-right')}>Received</TableHead>
            <TableHead className={cn(head, 'text-right')}>Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className={band}>
            <TableCell className={cell}>{from}</TableCell>
            <TableCell className={cell}>Previous Balance</TableCell>
            <TableCell className={cell} />
            <TableCell className={cell} />
            <TableCell className={cn(cell, 'text-right')}>
              {formatAmount(statement.previousBalance)}
            </TableCell>
          </TableRow>
          {statement.lines.map((line) => (
            <TableRow key={line.id} className="hover:bg-transparent">
              <TableCell className={cell}>{formatDate(line.date)}</TableCell>
              <TableCell className={cn(cell, 'w-full whitespace-normal wrap-anywhere')}>
                {line.title}
                {line.details.map((detail, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {detail}
                  </p>
                ))}
              </TableCell>
              <TableCell className={cn(cell, 'text-right')}>
                {line.bill > 0 ? formatAmount(line.bill) : ''}
              </TableCell>
              <TableCell className={cn(cell, 'text-right')}>
                {line.received > 0 ? formatAmount(line.received) : ''}
              </TableCell>
              <TableCell className={cn(cell, 'text-right')}>{formatAmount(line.balance)}</TableCell>
            </TableRow>
          ))}
          <TableRow className={band}>
            <TableCell className={cell} />
            <TableCell className={cn(cell, 'text-right')}>Total</TableCell>
            <TableCell className={cn(cell, 'text-right')}>
              {formatAmount(statement.totalBill)}
            </TableCell>
            <TableCell className={cn(cell, 'text-right')}>
              {formatAmount(statement.totalReceived)}
            </TableCell>
            <TableCell className={cell} />
          </TableRow>
          <TableRow className={band}>
            <TableCell className={cell} />
            <TableCell className={cn(cell, 'text-right')}>Balance C/F</TableCell>
            <TableCell className={cell} />
            <TableCell className={cell} />
            <TableCell className={cn(cell, 'text-right')}>
              {formatAmount(statement.balanceCarriedForward)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      {statement.lines.length === 0 ? (
        <p className="text-center text-muted-foreground">No invoices or payments in these dates.</p>
      ) : null}
    </div>
  )
}
