import type {
    PortfolioProjection,
    SimulatorInputs,
    YearlyDataPoint,
  } from '../types/simulator.ts'
  import type { CrashConfig } from './stressTestEngine.ts'
  
  const EUR_RON_RATE = 4.97
  const CASS_THRESHOLD_EUR = 2400
  
  export function calculateEnhancedProjection(
    inputs: SimulatorInputs,
    crash: CrashConfig,
    annualStepUpRate: number,
  ): PortfolioProjection {
    const effectiveCrashYear = Math.min(inputs.years, Math.max(1, crash.crashYear))
    const clampedDrop = Math.min(0.9, Math.max(0.05, crash.crashDrop))
    const safeStepUp = Math.max(0, annualStepUpRate)
  
    const yearly: YearlyDataPoint[] = [
      {
        year: 0,
        nominalValue: inputs.initialAmount,
        realValue: inputs.initialAmount,
        contributions: inputs.initialAmount,
        nominalProfit: 0,
      },
    ]
  
    let currentNominal = inputs.initialAmount
    let totalContributions = inputs.initialAmount
  
    for (let year = 1; year <= inputs.years; year++) {
      const isCrashYear = crash.enabled && year === effectiveCrashYear
      const annualRateForYear = isCrashYear ? -clampedDrop : inputs.annualReturnRate
      const monthlyRate = Math.pow(1 + annualRateForYear, 1 / 12) - 1
  
      const monthlyContributionForYear =
        inputs.monthlyContribution * Math.pow(1 + safeStepUp, year - 1)
  
      for (let month = 0; month < 12; month++) {
        currentNominal =
          currentNominal * (1 + monthlyRate) + monthlyContributionForYear
        totalContributions += monthlyContributionForYear
      }
  
      const inflationFactor = Math.pow(1 + inputs.inflationRate, year)
      const realValue = currentNominal / inflationFactor
      const nominalProfit = currentNominal - totalContributions
  
      yearly.push({
        year,
        nominalValue: currentNominal,
        realValue,
        contributions: totalContributions,
        nominalProfit,
      })
    }
  
    const finalNominalValue = currentNominal
    const finalInflationFactor = Math.pow(1 + inputs.inflationRate, inputs.years)
    const finalRealValue = finalNominalValue / finalInflationFactor
    const nominalProfit = finalNominalValue - totalContributions
    const realProfit = finalRealValue - totalContributions
  
    const taxRate =
      inputs.brokerType === 'external'
        ? 0.1
        : inputs.holdingOverOneYear
          ? 0.01
          : 0.03
  
    const positiveProfit = Math.max(0, nominalProfit)
    const taxAmount = positiveProfit * taxRate
    const netNominalValue = finalNominalValue - taxAmount
    const netRealValue = netNominalValue / finalInflationFactor
  
    const profitInEur =
      inputs.currency === 'EUR' ? positiveProfit : positiveProfit / EUR_RON_RATE
  
    return {
      yearly,
      summary: {
        currency: inputs.currency,
        brokerType: inputs.brokerType,
        holdingOverOneYear: inputs.holdingOverOneYear,
        totalContributions,
        finalNominalValue,
        finalRealValue,
        nominalProfit,
        realProfit,
        taxRate,
        taxAmount,
        netNominalValue,
        netRealValue,
        profitInEur,
        cassThresholdEur: CASS_THRESHOLD_EUR,
        exceedsCassThreshold: profitInEur > CASS_THRESHOLD_EUR,
      },
    }
  }