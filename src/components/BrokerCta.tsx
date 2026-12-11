import { ExternalLink } from 'lucide-react'
import { translations, type Language } from '../i18n/translations.ts'

interface BrokerCtaProps {
  lang: Language
}

export function BrokerCta({ lang }: BrokerCtaProps) {
  const t = translations[lang]

  const brokers = [
    {
      name: 'XTB România',
      tag: lang === 'ro' ? 'Popular pentru ETF-uri' : 'Popular for ETFs',
      taxRegime:
        lang === 'ro'
          ? '1% (>1 an) / 3% (<1 an) la sursă'
          : '1% (>1 yr) / 3% (<1 yr) withheld',
      isRoWithholding: true,
      currencies: 'EUR, RON, USD',
      highlight:
        lang === 'ro'
          ? '0% comision până la 100.000 EUR/lună rulaj și ETF-uri fracționare.'
          : '0% commission up to €100,000/month turnover and fractional ETFs.',
      affiliateUrl: '#',
    },
    {
      name: 'TradeVille',
      tag: lang === 'ro' ? 'Bursă locală & externă' : 'Local & global markets',
      taxRegime:
        lang === 'ro'
          ? '1% (>1 an) / 3% (<1 an) la sursă'
          : '1% (>1 yr) / 3% (<1 yr) withheld',
      isRoWithholding: true,
      currencies: 'RON, EUR, USD',
      highlight:
        lang === 'ro'
          ? 'Acces direct la BVB (inclusiv ETF BET) și piețe externe din același cont.'
          : 'Direct access to Bucharest Stock Exchange (BVB) and international ETFs.',
      affiliateUrl: '#',
    },
    {
      name: 'Interactive Brokers',
      tag: lang === 'ro' ? 'Broker global' : 'Global broker',
      taxRegime:
        lang === 'ro'
          ? '10% pe câștig net (Declarația Unică)'
          : '10% on net gain (self-filed)',
      isRoWithholding: false,
      currencies: 'EUR, USD, GBP',
      highlight:
        lang === 'ro'
          ? 'Gamă completă de ETF-uri UCITS și compensarea pierderilor între ani.'
          : 'Full range of UCITS ETFs and multi-year loss offsetting.',
      affiliateUrl: '#',
    },
  ]

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="max-w-2xl">
        <h2 className="text-base font-semibold text-slate-900">{t.brokersTitle}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-600">{t.brokersSub}</p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium uppercase tracking-wider text-slate-500">
              <th className="pb-3 pr-4">{t.colBroker}</th>
              <th className="pb-3 pr-4">{t.colTaxRegime}</th>
              <th className="pb-3 pr-4">{t.colCurrencies}</th>
              <th className="pb-3 pr-4">{t.colAdvantage}</th>
              <th className="pb-3 text-right">{t.colAction}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {brokers.map((broker) => (
              <tr key={broker.name} className="align-middle">
                <td className="py-4 pr-4">
                  <div className="font-semibold text-slate-900">{broker.name}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{broker.tag}</div>
                </td>
                <td className="py-4 pr-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      broker.isRoWithholding
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {broker.taxRegime}
                  </span>
                </td>
                <td className="py-4 pr-4 text-xs font-medium text-slate-700">
                  {broker.currencies}
                </td>
                <td className="py-4 pr-4 text-xs leading-5 text-slate-600">
                  {broker.highlight}
                </td>
                <td className="py-4 text-right">
                  <a
                    href={broker.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  >
                    {t.openAccount}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}