import type { LedgerPresetId } from './types'

export const LEDGER_PRESETS: { id: LedgerPresetId; label: string }[] = [
  { id: 'thisMonth', label: 'This month' },
  { id: 'lastMonth', label: 'Last month' },
  { id: 'thisYear', label: 'This year' },
  { id: 'all', label: 'All time' }
]
