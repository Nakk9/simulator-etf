import type { Language } from '../i18n/translations.ts'

interface QuickNavBarProps {
  lang: Language
}

export function QuickNavBar({ lang }: QuickNavBarProps) {
  const items = [
    { id: 'sec-calculator', label: lang === 'ro' ? '1. Calculator & Taxe' : '1. Calculator & Taxes' },
    { id: 'sec-withdrawal', label: lang === 'ro' ? '2. Simulare Pensie' : '2. Retirement Drawdown' },
    { id: 'sec-goals', label: lang === 'ro' ? '3. Obiective & FIRE' : '3. Goals & FIRE' },
    { id: 'sec-mixer', label: lang === 'ro' ? '4. Mix Portofoliu' : '4. Portfolio Mixer' },
    { id: 'sec-brokers', label: lang === 'ro' ? '5. Pași & Brokeri' : '5. Steps & Brokers' },
  ]

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-2 z-20 mb-5 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-xs print:hidden"
    >
      <span className="shrink-0 pr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {lang === 'ro' ? 'Salt la:' : 'Jump to:'}
      </span>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => scrollToSection(item.id)}
          className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}