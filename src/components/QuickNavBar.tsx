import { useEffect, useState } from 'react'
import { ArrowUp, Compass } from 'lucide-react'
import type { Language } from '../i18n/translations.ts'

interface QuickNavBarProps {
  lang: Language
}

export function QuickNavBar({ lang }: QuickNavBarProps) {
  const [activeId, setActiveId] = useState<string>('sec-calculator')

  const items = [
    { id: 'sec-calculator', label: lang === 'ro' ? 'Calculator' : 'Calculator' },
    { id: 'sec-compare', label: lang === 'ro' ? 'ETF vs. Fidelis & CASS' : 'ETF vs. Bonds & CASS' },
    { id: 'sec-withdrawal', label: lang === 'ro' ? 'Simulare Pensie' : 'Drawdown' },
    { id: 'sec-goals', label: lang === 'ro' ? 'Obiective & FIRE' : 'Goals & FIRE' },
    { id: 'sec-mixer', label: lang === 'ro' ? 'Mix Portofoliu' : 'Portfolio Mixer' },
    { id: 'sec-brokers', label: lang === 'ro' ? 'Brokeri' : 'Brokers' },
  ]

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 190
      for (let i = items.length - 1; i >= 0; i--) {
        const el = document.getElementById(items[i].id)
        if (el && el.offsetTop <= scrollPosition) {
          setActiveId(items[i].id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  })

  const scrollToSection = (id: string) => {
    setActiveId(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-3 z-30 mb-6 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-2 shadow-lg shadow-slate-900/5 backdrop-blur-md print:hidden"
    >
      <div className="flex items-center gap-1 overflow-x-auto">
        <span className="hidden shrink-0 items-center gap-1 pl-1 pr-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:inline-flex">
          <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          {lang === 'ro' ? 'Navigare' : 'Explore'}
        </span>
        {items.map((item, idx) => {
          const isActive = activeId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 dark:bg-emerald-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="mr-1 opacity-65">{idx + 1}.</span>
              {item.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        title={lang === 'ro' ? 'Înapoi sus' : 'Back to top'}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{lang === 'ro' ? 'Sus' : 'Top'}</span>
      </button>
    </nav>
  )
}