import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  FileSpreadsheet,
  Globe,
  Layers,
  Moon,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
} from 'lucide-react'
import { NextStepsChecklist, TopBeginnerSteps } from './components/BeginnerGuide.tsx'
import { BrokerCta } from './components/BrokerCta.tsx'
import { CassOptimizerBox } from './components/CassOptimizerBox.tsx'
import { DistVsAccTaxBox } from './components/DistVsAccTaxBox.tsx'
import { GoalAndDelayBox } from './components/GoalAndDelayBox.tsx'
import { GrowthChart } from './components/GrowthChart.tsx'
import { InputPanel } from './components/InputPanel.tsx'
import { MilestonesBar } from './components/MilestonesBar.tsx'
import { ModelPortfoliosAndFaq } from './components/ModelPortfoliosAndFaq.tsx'
import { MonteCarloBox } from './components/MonteCarloBox.tsx'
import { PassiveIncomeBox } from './components/PassiveIncomeBox.tsx'
import { PortfolioMixerBox } from './components/PortfolioMixerBox.tsx'
import { QuickNavBar } from './components/QuickNavBar.tsx'
import { ReverseGoalBox } from './components/ReverseGoalBox.tsx'
import {
  SavedScenariosBox,
  type SavedScenarioItem,
} from './components/SavedScenariosBox.tsx'
import { ScenarioCompareBox } from './components/ScenarioCompareBox.tsx'
import { SnowballAndFireBox } from './components/SnowballAndFireBox.tsx'
import { StepUpPanel } from './components/StepUpPanel.tsx'
import { StressTestPanel } from './components/StressTestPanel.tsx'
import { TaxSummary } from './components/TaxSummary.tsx'
import { TerAndCashComparisonBox } from './components/TerAndCashComparisonBox.tsx'
import { WithdrawalPhaseBox } from './components/WithdrawalPhaseBox.tsx'
import { YearlyTable } from './components/YearlyTable.tsx'
import { translations, type Language } from './i18n/translations.ts'
import type { BrokerType, Currency, SimulatorInputs } from './types/simulator.ts'
import { calculateEnhancedProjection } from './utils/enhancedProjection.ts'
import { downloadProjectionCsv } from './utils/exportCsv.ts'
import { formatCurrency } from './utils/formatCurrency.ts'
import { type CrashConfig } from './utils/stressTestEngine.ts'

const STORAGE_KEY = 'etf_simulator_inputs_v1'
const THEME_KEY = 'etf_simulator_theme_v1'
const LANG_KEY = 'etf_simulator_lang_v1'
const MODE_KEY = 'etf_simulator_advanced_v1'

const DEFAULT_INPUTS: SimulatorInputs = {
  initialAmount: 1_000,
  monthlyContribution: 200,
  years: 15,
  annualReturnRate: 0.08,
  inflationRate: 0.04,
  brokerType: 'ro',
  holdingOverOneYear: true,
  currency: 'EUR',
}

const DEFAULT_CRASH: CrashConfig = {
  enabled: false,
  crashYear: 5,
  crashDrop: 0.35,
}

function loadInitialLang(): Language {
  const params = new URLSearchParams(window.location.search)
  if (params.get('lang') === 'en') return 'en'
  if (params.get('lang') === 'ro') return 'ro'
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'en' || saved === 'ro') return saved
  } catch {
    // Ignoră erorile de stocare
  }
  return 'ro'
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {
    // Ignoră erorile de stocare
  }
  return false
}

function loadInitialAdvanced(): boolean {
  try {
    return localStorage.getItem(MODE_KEY) === '1'
  } catch {
    return false
  }
}

function loadInitialInputs(): SimulatorInputs {
  const params = new URLSearchParams(window.location.search)
  if (params.has('init') || params.has('monthly') || params.has('years')) {
    const parseNum = (key: string, fallback: number) => {
      const raw = params.get(key)
      if (raw === null || raw.trim() === '') return fallback
      const parsed = Number(raw)
      return Number.isFinite(parsed) ? parsed : fallback
    }

    const brokerParam = params.get('broker')
    const currencyParam = params.get('cur')

    return {
      initialAmount: Math.max(0, parseNum('init', DEFAULT_INPUTS.initialAmount)),
      monthlyContribution: Math.max(0, parseNum('monthly', DEFAULT_INPUTS.monthlyContribution)),
      years: Math.min(40, Math.max(1, Math.round(parseNum('years', DEFAULT_INPUTS.years)))),
      annualReturnRate: Math.min(0.5, Math.max(0, parseNum('ret', DEFAULT_INPUTS.annualReturnRate))),
      inflationRate: Math.min(0.3, Math.max(0, parseNum('inf', DEFAULT_INPUTS.inflationRate))),
      brokerType: (brokerParam === 'external' ? 'external' : 'ro') as BrokerType,
      holdingOverOneYear: params.get('hold') !== '0',
      currency: (currencyParam === 'RON' ? 'RON' : 'EUR') as Currency,
    }
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return { ...DEFAULT_INPUTS, ...JSON.parse(saved) }
    }
  } catch {
    // Ignoră erorile de acces la localStorage
  }

  return DEFAULT_INPUTS
}

function loadInitialCrash(): CrashConfig {
  const params = new URLSearchParams(window.location.search)
  if (params.get('crash') === '1') {
    return {
      enabled: true,
      crashYear: Math.max(1, Number(params.get('cyear')) || 5),
      crashDrop: Number(params.get('cdrop')) || 0.35,
    }
  }
  return DEFAULT_CRASH
}

function loadInitialStepUp(): number {
  const params = new URLSearchParams(window.location.search)
  return Math.max(0, Number(params.get('step')) || 0)
}

export default function App() {
  const [inputs, setInputs] = useState<SimulatorInputs>(loadInitialInputs)
  const [crash, setCrash] = useState<CrashConfig>(loadInitialCrash)
  const [stepUpRate, setStepUpRate] = useState<number>(loadInitialStepUp)
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme)
  const [lang, setLang] = useState<Language>(loadInitialLang)
  const [isAdvanced, setIsAdvanced] = useState<boolean>(loadInitialAdvanced)
  const [copied, setCopied] = useState(false)

  const t = translations[lang]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light')
    } catch {
      // Ignoră erorile de stocare
    }
  }, [isDark])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Ignoră erorile de stocare
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(MODE_KEY, isAdvanced ? '1' : '0')
    } catch {
      // Ignoră erorile de stocare
    }
  }, [isAdvanced])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs))
    } catch {
      // Ignoră erorile de stocare
    }
  }, [inputs])

  const handleInputsChange = (next: SimulatorInputs) => {
    if (next.currency !== inputs.currency) {
      const factor = next.currency === 'RON' ? 5 : 0.2
      setInputs({
        ...next,
        initialAmount: Math.round(next.initialAmount * factor),
        monthlyContribution: Math.round(next.monthlyContribution * factor),
      })
      return
    }
    setInputs(next)
  }

  const handleLoadSavedScenario = (item: SavedScenarioItem) => {
    setInputs(item.inputs)
    setStepUpRate(item.stepUpRate)
    setCrash(item.crash)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const fixedNoCrashProjection = useMemo(
    () => calculateEnhancedProjection(inputs, DEFAULT_CRASH, 0),
    [inputs],
  )

  const noCrashProjection = useMemo(
    () => calculateEnhancedProjection(inputs, DEFAULT_CRASH, stepUpRate),
    [inputs, stepUpRate],
  )

  const projection = useMemo(
    () => calculateEnhancedProjection(inputs, crash, stepUpRate),
    [inputs, crash, stepUpRate],
  )

  const { summary } = projection
  const netProfitOnly = Math.max(0, summary.nominalProfit - summary.taxAmount)

  const presets = [
    { label: t.presetSp500, annualReturnRate: 0.1 },
    { label: t.presetWorld, annualReturnRate: 0.08 },
    { label: t.presetSafe, annualReturnRate: 0.05 },
  ]

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.origin + window.location.pathname)
    url.searchParams.set('init', String(inputs.initialAmount))
    url.searchParams.set('monthly', String(inputs.monthlyContribution))
    url.searchParams.set('years', String(inputs.years))
    url.searchParams.set('ret', String(inputs.annualReturnRate))
    url.searchParams.set('inf', String(inputs.inflationRate))
    url.searchParams.set('broker', inputs.brokerType)
    url.searchParams.set('hold', inputs.holdingOverOneYear ? '1' : '0')
    url.searchParams.set('cur', inputs.currency)
    url.searchParams.set('lang', lang)
    if (stepUpRate > 0) url.searchParams.set('step', String(stepUpRate))
    if (crash.enabled) {
      url.searchParams.set('crash', '1')
      url.searchParams.set('cyear', String(crash.crashYear))
      url.searchParams.set('cdrop', String(crash.crashDrop))
    }

    await navigator.clipboard.writeText(url.toString())
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS)
    setCrash(DEFAULT_CRASH)
    setStepUpRate(0)
    try {
      localStorage.removeItem(STORAGE_KEY)
      window.history.replaceState({}, '', window.location.pathname)
    } catch {
      // Ignoră erorile de resetare
    }
  }

  return (
    <div className="mx-auto min-h-svh max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            {t.badge}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            {t.title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm">
            <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-slate-500" />
            {(['ro', 'en'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold uppercase transition ${
                  lang === code
                    ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                {t.dayMode}
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" />
                {t.nightMode}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.reset}
          </button>

          <button
            type="button"
            onClick={() =>
              downloadProjectionCsv(projection.yearly, summary, inputs.currency, lang)
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
            Excel / CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.exportPdf}
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                {t.linkCopied}
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                {t.copyLink}
              </>
            )}
          </button>
        </div>
      </header>

      <TopBeginnerSteps lang={lang} />

      <QuickNavBar lang={lang} />

      <div
        id="sec-calculator"
        className="mb-5 flex scroll-mt-20 flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center print:hidden"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-slate-500">{t.quickScenarios}</span>
          {presets.map((preset) => {
            const isActive = Math.abs(inputs.annualReturnRate - preset.annualReturnRate) < 0.001
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setInputs((prev) => ({ ...prev, annualReturnRate: preset.annualReturnRate }))
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setIsAdvanced(false)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              !isAdvanced
                ? 'bg-white text-emerald-800 shadow-2xs dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.simpleMode}
          </button>
          <button
            type="button"
            onClick={() => setIsAdvanced(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isAdvanced
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {t.advancedMode}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22.5rem_minmax(0,1fr)]">
        <div className="print:hidden">
          <InputPanel inputs={inputs} lang={lang} onChange={handleInputsChange} />

          {isAdvanced && (
            <div className="animate-fade-in">
              <StepUpPanel
                stepUpRate={stepUpRate}
                monthlyContribution={inputs.monthlyContribution}
                years={inputs.years}
                currency={inputs.currency}
                fixedNetValue={fixedNoCrashProjection.summary.netNominalValue}
                currentNetValue={noCrashProjection.summary.netNominalValue}
                onChange={setStepUpRate}
              />
              <StressTestPanel
                crash={crash}
                maxYears={inputs.years}
                currency={inputs.currency}
                normalNetValue={noCrashProjection.summary.netNominalValue}
                stressedNetValue={summary.netNominalValue}
                onChange={setCrash}
              />
            </div>
          )}
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-500">{t.finalValueTitle}</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {stepUpRate > 0 && (
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                  {t.badgeStepUp.replace('{rate}', String(Math.round(stepUpRate * 100)))}
                </span>
              )}
              {crash.enabled && (
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  {t.badgeCrash
                    .replace('{drop}', String(Math.round(crash.crashDrop * 100)))
                    .replace('{year}', String(Math.min(inputs.years, crash.crashYear)))}
                </span>
              )}
            </div>
          </div>

          <p
            className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl"
            aria-live="polite"
          >
            {formatCurrency(summary.netNominalValue, inputs.currency)}
          </p>

          <p className="mt-1 text-sm text-slate-600">
            {t.afterTaxSubtitle
              .replace('{tax}', `${Math.round(summary.taxRate * 100)}%`)
              .replace('{years}', String(inputs.years))
              .replace('{unit}', inputs.years === 1 ? t.yearUnit : t.yearsUnit)}{' '}
            {t.todayPurchasingPower}{' '}
            <strong className="font-semibold text-slate-800">
              {formatCurrency(summary.netRealValue, inputs.currency)}
            </strong>
            .
          </p>

          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <EndpointStat
              label={t.statDeposited}
              note={t.statDepositedNote}
              value={summary.totalContributions}
              currency={inputs.currency}
            />
            <EndpointStat
              label={t.statProfitNet}
              note={t.statProfitNetNote}
              value={netProfitOnly}
              currency={inputs.currency}
              highlight
            />
            <EndpointStat
              label={t.statGross}
              note={t.statGrossNote}
              value={summary.finalNominalValue}
              currency={inputs.currency}
            />
          </dl>

          <MilestonesBar
            yearly={projection.yearly}
            currency={inputs.currency}
            lang={lang}
          />

          <div className="mt-6">
            <GrowthChart
              yearly={projection.yearly}
              currency={inputs.currency}
              lang={lang}
            />
          </div>

          <TaxSummary summary={summary} lang={lang} />
          <DistVsAccTaxBox inputs={inputs} summary={summary} lang={lang} />
          <PassiveIncomeBox inputs={inputs} summary={summary} lang={lang} />

          {isAdvanced && (
            <div className="animate-fade-in">
              <CassOptimizerBox summary={summary} />
              <TerAndCashComparisonBox inputs={inputs} summary={summary} />
            </div>
          )}

          <YearlyTable yearly={projection.yearly} currency={inputs.currency} lang={lang} />

          {!isAdvanced && (
            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600 print:hidden">
              {t.simpleModeHint}
            </div>
          )}
        </section>
      </div>

      <SavedScenariosBox
        inputs={inputs}
        summary={summary}
        stepUpRate={stepUpRate}
        crash={crash}
        lang={lang}
        onLoadScenario={handleLoadSavedScenario}
      />

      <WithdrawalPhaseBox
        startingCapital={summary.netNominalValue}
        accumulationYears={inputs.years}
        inflationRate={inputs.inflationRate}
        currency={inputs.currency}
        lang={lang}
      />

      <div id="sec-goals" className="scroll-mt-20">
        <SnowballAndFireBox
          yearly={projection.yearly}
          netNominalValue={summary.netNominalValue}
          currency={inputs.currency}
          lang={lang}
        />

        <ReverseGoalBox
          inputs={inputs}
          lang={lang}
          onApplyMonthlyContribution={(monthlyAmount) =>
            setInputs((prev) => ({ ...prev, monthlyContribution: monthlyAmount }))
          }
        />
      </div>

      <div id="sec-mixer" className="scroll-mt-20">
        <PortfolioMixerBox
          lang={lang}
          onApplyReturnRate={(rate) =>
            setInputs((prev) => ({ ...prev, annualReturnRate: rate }))
          }
        />
      </div>

      {isAdvanced && (
        <div className="animate-fade-in">
          <ScenarioCompareBox
            inputs={inputs}
            summary={summary}
            stepUpRate={stepUpRate}
            crash={crash}
          />
          <MonteCarloBox inputs={inputs} />
          <GoalAndDelayBox inputs={inputs} currentNetValue={summary.netNominalValue} />
        </div>
      )}

      <div id="sec-brokers" className="scroll-mt-20">
        <NextStepsChecklist lang={lang} />

        <ModelPortfoliosAndFaq
          onApplyReturnRate={(rate) =>
            setInputs((prev) => ({ ...prev, annualReturnRate: rate }))
          }
        />

        <div className="print:hidden">
          <BrokerCta lang={lang} />
        </div>
      </div>

      <p className="mt-6 text-xs leading-5 text-slate-500">{t.disclaimer}</p>
    </div>
  )
}

function EndpointStat({
  label,
  note,
  value,
  currency,
  highlight = false,
}: {
  label: string
  note: string
  value: number
  currency: Currency
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-xl px-3.5 py-2.5 transition-colors ${
        highlight
          ? 'border border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/20'
          : 'bg-slate-50'
      }`}
    >
      <dt className="text-xs font-medium text-slate-600">{label}</dt>
      <dd
        className={`mt-1 text-base font-semibold tabular-nums ${
          highlight ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900'
        }`}
      >
        {highlight && value > 0 ? '+' : ''}
        {formatCurrency(value, currency)}
      </dd>
      <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
    </div>
  )
}