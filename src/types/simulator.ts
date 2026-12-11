/** Broker cu reținere la sursă în România, sau broker extern. */
export type BrokerType = 'ro' | 'external'

/** Moneda în care sunt exprimate sumele din formular și din rezultate. */
export type Currency = 'RON' | 'EUR'

/**
 * Ipotezele simulării.
 * `annualReturnRate` și `inflationRate` sunt fracții zecimale (0.08 = 8% pe an).
 */
export interface SimulatorInputs {
  initialAmount: number
  monthlyContribution: number
  years: number
  annualReturnRate: number
  inflationRate: number
  brokerType: BrokerType
  /** true → 1% la broker RO; false → 3%. Ignorat pentru cota de 10% a brokerului extern. */
  holdingOverOneYear: boolean
  currency: Currency
}

/** Un punct de pe grafic, la început sau la sfârșitul unui an (ori la orizontul final). */
export interface YearlyDataPoint {
  /** Ani de la start. 0 este momentul sumei inițiale, înainte de orice contribuție lunară. */
  year: number
  nominalValue: number
  /** Puterea de cumpărare de azi a valorii nominale. */
  realValue: number
  /** Capital depus până la acel moment, în termeni nominali. */
  contributions: number
  nominalProfit: number
}

/** Rezultatul fiscal și valorile finale, după impozitul pe profit. */
export interface ProjectionSummary {
  currency: Currency
  brokerType: BrokerType
  holdingOverOneYear: boolean
  totalContributions: number
  finalNominalValue: number
  finalRealValue: number
  nominalProfit: number
  /** Valoarea reală finală minus contribuțiile exprimate în puterea de cumpărare de azi. */
  realProfit: number
  /** Cota aplicată pe profitul nominal pozitiv. */
  taxRate: number
  taxAmount: number
  netNominalValue: number
  netRealValue: number
  /** Profitul nominal convertit orientativ în EUR, pentru comparația cu pragul CASS. */
  profitInEur: number
  cassThresholdEur: number
  exceedsCassThreshold: boolean
}

export interface PortfolioProjection {
  yearly: YearlyDataPoint[]
  summary: ProjectionSummary
}
