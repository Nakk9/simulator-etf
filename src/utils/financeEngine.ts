import type {
  BrokerType,
  Currency,
  PortfolioProjection,
  SimulatorInputs,
  YearlyDataPoint,
} from '../types/simulator.ts'

/** Cota pentru deținere peste 1 an la un broker cu reținere la sursă în România. */
export const TAX_RATE_RO_LONG_TERM = 0.01

/** Cota pentru deținere sub 1 an la un broker cu reținere la sursă în România. */
export const TAX_RATE_RO_SHORT_TERM = 0.03

/** Cota pe profit la un broker extern, indiferent de perioada de deținere. */
export const TAX_RATE_EXTERNAL = 0.1

/** Prag orientativ de profit peste care poate apărea obligația de CASS. */
export const CASS_PROFIT_THRESHOLD_EUR = 2400

/**
 * Curs fix, doar pentru a compara un profit în RON cu pragul în EUR.
 * Nu este un curs de piață.
 */
export const INDICATIVE_EUR_RON = 4.97

const MONTHS_PER_YEAR = 12
const MAX_YEARS = 100

export function resolveIncomeTaxRate(
  brokerType: BrokerType,
  holdingOverOneYear: boolean,
): number {
  if (brokerType === 'external') return TAX_RATE_EXTERNAL
  return holdingOverOneYear ? TAX_RATE_RO_LONG_TERM : TAX_RATE_RO_SHORT_TERM
}

export function calculatePortfolioProjection(
  inputs: SimulatorInputs,
): PortfolioProjection {
  const initialAmount = nonNegative(inputs.initialAmount)
  const monthlyContribution = nonNegative(inputs.monthlyContribution)
  const annualReturnRate = safeAnnualRate(inputs.annualReturnRate)
  const inflationRate = safeAnnualRate(inputs.inflationRate)
  const totalMonths = Math.min(
    MAX_YEARS * MONTHS_PER_YEAR,
    Math.max(0, Math.round(nonNegative(inputs.years) * MONTHS_PER_YEAR)),
  )
  const monthlyReturn = monthlyRate(annualReturnRate)

  let nominalValue = initialAmount
  let contributions = initialAmount
  let contributionsInTodayMoney = initialAmount
  const yearly: YearlyDataPoint[] = [
    point(0, nominalValue, contributions, inflationRate),
  ]

  for (let month = 1; month <= totalMonths; month += 1) {
    nominalValue = nominalValue * (1 + monthlyReturn) + monthlyContribution
    contributions += monthlyContribution
    contributionsInTodayMoney +=
      monthlyContribution / inflationFactor(inflationRate, month / MONTHS_PER_YEAR)

    if (month % MONTHS_PER_YEAR === 0 || month === totalMonths) {
      yearly.push(point(month / MONTHS_PER_YEAR, nominalValue, contributions, inflationRate))
    }
  }

  const elapsedYears = totalMonths / MONTHS_PER_YEAR
  const finalNominalValue = nominalValue
  const finalRealValue = deflate(finalNominalValue, inflationRate, elapsedYears)
  const nominalProfit = finalNominalValue - contributions
  const realProfit = finalRealValue - contributionsInTodayMoney
  const taxableProfit = Math.max(0, nominalProfit)
  const taxRate = resolveIncomeTaxRate(inputs.brokerType, inputs.holdingOverOneYear)
  const taxAmount = taxableProfit * taxRate
  const netNominalValue = finalNominalValue - taxAmount
  const profitInEur = toEur(nominalProfit, inputs.currency)

  return {
    yearly,
    summary: {
      currency: inputs.currency,
      brokerType: inputs.brokerType,
      holdingOverOneYear: inputs.holdingOverOneYear,
      totalContributions: contributions,
      finalNominalValue,
      finalRealValue,
      nominalProfit,
      realProfit,
      taxRate,
      taxAmount,
      netNominalValue,
      netRealValue: deflate(netNominalValue, inflationRate, elapsedYears),
      profitInEur,
      cassThresholdEur: CASS_PROFIT_THRESHOLD_EUR,
      exceedsCassThreshold: profitInEur > CASS_PROFIT_THRESHOLD_EUR,
    },
  }
}

function point(
  year: number,
  nominalValue: number,
  contributions: number,
  inflationRate: number,
): YearlyDataPoint {
  return {
    year,
    nominalValue,
    realValue: deflate(nominalValue, inflationRate, year),
    contributions,
    nominalProfit: nominalValue - contributions,
  }
}

/** (1 + r) ^ (1 / 12) - 1, pentru o rată anuală efectivă r. */
function monthlyRate(annualRate: number): number {
  return inflationFactor(annualRate, 1 / MONTHS_PER_YEAR) - 1
}

function deflate(nominal: number, inflationRate: number, years: number): number {
  return nominal / inflationFactor(inflationRate, years)
}

function inflationFactor(annualRate: number, years: number): number {
  return (1 + annualRate) ** years
}

function toEur(amount: number, currency: Currency): number {
  return currency === 'EUR' ? amount : amount / INDICATIVE_EUR_RON
}

function nonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, value)
}

/** Ține baza (1 + r) strict pozitivă, ca ridicarea la putere să rămână reală. */
function safeAnnualRate(value: number): number {
  if (!Number.isFinite(value)) return 0
  return value <= -1 ? -0.999999 : value
}
