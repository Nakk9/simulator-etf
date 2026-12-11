# Simulator portofoliu ETF (România)

Aplicație web client-side, fără backend. Toate calculele rulează în browser.

## Obiectiv

Simularea unui portofoliu de ETF-uri ajustat la inflație și la taxele locale din România:

- broker cu reținere la sursă în România: **1%** pe profit dacă deținerea este peste 1 an, **3%** dacă este sub 1 an;
- broker extern: **10%** pe profit;
- prag orientativ CASS: **2.400 EUR** profit (flag, fără a include CASS în suma impozitului).

Impozitul se aplică exclusiv pe profitul nominal (valoarea finală minus capitalul depus), nu pe întreg portofoliul.

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`)
- `recharts`
- `lucide-react`

## Arhitectură

| Fișier | Rol |
| --- | --- |
| `src/types/simulator.ts` | Tipurile pentru input-uri, punctele anuale ale graficului și sumarul final |
| `src/utils/financeEngine.ts` | `calculatePortfolioProjection(inputs)` |
| `src/components/InputPanel.tsx` | Formularul de ipoteze |
| `src/components/GrowthChart.tsx` | Grafic nominal vs. real vs. contribuții |
| `src/components/TaxSummary.tsx` | Profit, impozit, valoare netă, flag CASS |
| `src/components/BrokerCta.tsx` | Îndemn contextual către brokerul ales |

`App.tsx` doar compune aceste piese; nu conține formule financiare.

## Convenții de calcul

- `annualReturnRate` și `inflationRate` sunt fracții zecimale (`0.08` = 8% pe an).
- Rata lunară efectivă: `(1 + r) ^ (1 / 12) - 1`. Contribuția lunară se adaugă la sfârșitul lunii, după capitalizare.
- Valoarea reală (puterea de cumpărare de azi) = valoarea nominală / `(1 + inflație) ^ ani`.
- Profitul nominal = valoarea nominală finală − (suma inițială + contribuțiile lunare).
- Conversia RON → EUR pentru pragul CASS folosește un curs orientativ fix de **4,97 RON/EUR**, nu un curs de piață.

## Pași

### Pasul 1 — Fundație

1. Tailwind CSS v4 în `vite.config.ts` (plugin `@tailwindcss/vite`) și `src/index.css` (`@import "tailwindcss"`).
2. `src/types/simulator.ts` cu input-urile (`initialAmount`, `monthlyContribution`, `years`, `annualReturnRate`, `inflationRate`, `brokerType`, `holdingOverOneYear`, `currency`), seria anuală și sumarul final.
3. `src/utils/financeEngine.ts` cu `calculatePortfolioProjection(inputs)`: rată lunară efectivă, ajustare la inflație, impozit doar pe profit, flag pentru pragul CASS.

`App.tsx` rămâne neschimbat în acest pas.

### Pasul 2 — Panoul de input

`InputPanel` controlează ipotezele și le expune către motor. Procentele din UI se convertesc în fracții zecimale înainte de calcul.

### Pasul 3 — Graficul de creștere

`GrowthChart` afișează, cu `recharts`, valoarea nominală, valoarea ajustată la inflație și capitalul depus.

### Pasul 4 — Sumarul fiscal

`TaxSummary` arată profitul, cota, impozitul, valoarea netă și dacă profitul depășește pragul orientativ CASS de 2.400 EUR.

### Pasul 5 — CTA broker

`BrokerCta` afișează un mesaj diferit pentru brokerul din România (reținere la sursă, 1% / 3%) și pentru brokerul extern (10% + atenționare CASS).

### Pasul 6 — Compunerea aplicației

`App.tsx` leagă panoul, graficul, sumarul și CTA-ul, fără logică fiscală proprie.
