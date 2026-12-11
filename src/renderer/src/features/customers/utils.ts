import { roundMoney } from '@shared/money'
import {
  endOfDay,
  endOfMonth,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfYear,
  subMonths
} from 'date-fns'

import type { Payment } from '@/features/payments/types'
import { paymentMethodLabels, type Order } from '@/features/sales/types'
import { orderTotal, summarizeInvoices } from '@/features/sales/utils'
import type { ShopSettings } from '@/features/settings/types'
import { formatAmount, formatCurrency, toDateInput } from '@/lib/format'
import type { Customer, LedgerLine, LedgerPresetId, LedgerRange, LedgerStatement } from './types'

export type LedgerEntry = {
  id: string
  date: string
  kind: 'invoice' | 'payment' | 'opening'
  description: string
  detail: string
  orderId?: string
  bill: number // the invoice total (invoices only)
  received: number // money received when buying (invoices) or later (payments)
  totalOwed: number // everything he owed you after this line
}

// One line per invoice (with the money received when buying on the same line) and one line per
// payment received later. "totalOwed" is his whole account after that line: it goes up by the bill,
// down by the money received. The newest line therefore equals what he owes you today.
export function buildLedger(
  customerId: string,
  orders: Order[],
  payments: Payment[],
  openingBalance = 0
): LedgerEntry[] {
  const summaries = summarizeInvoices(orders, payments)

  const invoices: Omit<LedgerEntry, 'totalOwed'>[] = orders
    .filter((order) => order.customerId === customerId)
    .map((order) => {
      const total = orderTotal(order)
      const atSale = Math.min(order.advance, total)
      const summary = summaries.get(order.id)
      const clearedLater = summary ? Math.max(0, summary.paid - atSale) : 0
      return {
        id: order.id,
        date: order.createdAt,
        kind: 'invoice',
        description: `Invoice ${order.invoiceNo}`,
        detail: [
          atSale > 0
            ? `Received when buying: ${paymentMethodLabels[order.method]}`
            : 'Nothing received when buying',
          clearedLater > 0 ? `${formatCurrency(clearedLater)} cleared by later payments` : ''
        ]
          .filter(Boolean)
          .join(' · '),
        orderId: order.id,
        bill: total,
        received: atSale
      }
    })

  const received: Omit<LedgerEntry, 'totalOwed'>[] = payments
    .filter((payment) => payment.customerId === customerId)
    .map((payment) => ({
      id: payment.id,
      date: payment.date,
      kind: 'payment',
      description: 'Payment received',
      detail: [paymentMethodLabels[payment.method], payment.note].filter(Boolean).join(' · '),
      bill: 0,
      received: payment.amount
    }))

  const before: Omit<LedgerEntry, 'totalOwed'>[] =
    openingBalance > 0
      ? [
          {
            id: 'opening',
            date: '',
            kind: 'opening',
            description: 'Owed from before',
            detail: 'What this customer already owed you before you started using Stockwise',
            bill: openingBalance,
            received: 0
          }
        ]
      : []

  const oldestFirst = [...before, ...invoices, ...received].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
  )
  let owed = 0
  return oldestFirst
    .map((row) => {
      owed += row.bill - row.received
      return { ...row, totalOwed: owed }
    })
    .reverse() // newest first
}

export function buildReminderMessage(
  customer: Customer,
  balance: number,
  settings: ShopSettings
): string {
  return [
    `Assalam o Alaikum ${customer.name},`,
    '',
    `This is a friendly reminder from ${settings.shopName}.`,
    `The amount you still owe us is ${formatCurrency(balance)}.`,
    '',
    'Kindly arrange the payment at your earliest convenience. Thank you!'
  ].join('\n')
}

// The From and To dates for a quick pick. "All time" starts on the day of his first record.
export function presetRange(
  preset: LedgerPresetId,
  customer: Customer,
  orders: Order[],
  payments: Payment[],
  today = new Date()
): LedgerRange {
  const to = toDateInput(today)
  if (preset === 'thisMonth') return { from: toDateInput(startOfMonth(today)), to }
  if (preset === 'thisYear') return { from: toDateInput(startOfYear(today)), to }
  if (preset === 'lastMonth') {
    const last = subMonths(today, 1)
    return { from: toDateInput(startOfMonth(last)), to: toDateInput(endOfMonth(last)) }
  }
  const dates = [
    customer.createdAt,
    ...orders.filter((o) => o.customerId === customer.id).map((o) => o.createdAt),
    ...payments.filter((p) => p.customerId === customer.id).map((p) => p.date)
  ]
  const first = dates.reduce((a, b) => (a < b ? a : b))
  return { from: toDateInput(parseISO(first)), to }
}

// The ledger for the chosen dates. Everything before the From date (with what he owed from before
// Stockwise) is added up into Previous Balance; each line inside the dates then moves the balance.
export function buildStatement(
  customer: Customer,
  orders: Order[],
  payments: Payment[],
  range: LedgerRange
): LedgerStatement {
  const start = startOfDay(parseISO(range.from))
  const end = endOfDay(parseISO(range.to))

  const invoices: Omit<LedgerLine, 'balance'>[] = orders
    .filter((order) => order.customerId === customer.id)
    .map((order) => {
      const total = orderTotal(order)
      return {
        id: order.id,
        date: order.createdAt,
        title: `Sale Invoice # ${order.invoiceNo}`,
        details: [
          ...order.items.map(
            (item) =>
              `${item.name}, ${item.qty} @ ${formatAmount(item.unitPrice)} = ${formatAmount(item.qty * item.unitPrice)}`
          ),
          ...(order.discount > 0 ? [`Discount ${formatAmount(order.discount)}`] : [])
        ],
        bill: total,
        received: Math.min(order.advance, total)
      }
    })

  const received: Omit<LedgerLine, 'balance'>[] = payments
    .filter((payment) => payment.customerId === customer.id)
    .map((payment) => ({
      id: payment.id,
      date: payment.date,
      title: `Payment received (${paymentMethodLabels[payment.method]})`,
      details: payment.note ? [payment.note] : [],
      bill: 0,
      received: payment.amount
    }))

  const oldestFirst = [...invoices, ...received].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
  )

  let balance = customer.openingBalance
  for (const entry of oldestFirst) {
    if (isBefore(parseISO(entry.date), start)) balance += entry.bill - entry.received
  }
  const previousBalance = roundMoney(balance)

  const lines: LedgerLine[] = []
  for (const entry of oldestFirst) {
    const date = parseISO(entry.date)
    if (isBefore(date, start) || isAfter(date, end)) continue
    balance += entry.bill - entry.received
    lines.push({ ...entry, balance: roundMoney(balance) })
  }

  return {
    range,
    previousBalance,
    lines,
    totalBill: roundMoney(lines.reduce((sum, line) => sum + line.bill, 0)),
    totalReceived: roundMoney(lines.reduce((sum, line) => sum + line.received, 0)),
    balanceCarriedForward: roundMoney(balance)
  }
}
