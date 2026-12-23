import type { Centavo, Settlement } from './types'
import { minTransfers } from './balance'

export { minTransfers }

// Re-export for convenience; actual implementation lives in balance.ts
export function simplifySettlements(
  balances: Record<string, Centavo>
): Settlement[] {
  return minTransfers(balances)
}
