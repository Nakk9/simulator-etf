import type { Currency } from '../types/simulator.ts'

export function formatCurrency(value: number, currency: Currency): string {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}
