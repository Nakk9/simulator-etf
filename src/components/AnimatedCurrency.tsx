import { useEffect, useRef, useState } from 'react'
import type { Currency } from '../types/simulator.ts'
import { formatCurrency } from '../utils/formatCurrency.ts'

interface AnimatedCurrencyProps {
  value: number
  currency: Currency
  durationMs?: number
}

export function AnimatedCurrency({
  value,
  currency,
  durationMs = 260,
}: AnimatedCurrencyProps) {
  const [displayValue, setDisplayValue] = useState<number>(value)
  const currentRef = useRef<number>(value)

  useEffect(() => {
    const startValue = currentRef.current
    const delta = value - startValue

    if (Math.abs(delta) < 0.5) {
      currentRef.current = value
      setDisplayValue(value)
      return
    }

    let frameId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / durationMs)
      // Cubic ease-out pentru oprire naturală
      const eased = 1 - Math.pow(1 - progress, 3)
      const nextVal = startValue + delta * eased

      currentRef.current = nextVal
      setDisplayValue(nextVal)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      } else {
        currentRef.current = value
        setDisplayValue(value)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value, durationMs])

  return <>{formatCurrency(displayValue, currency)}</>
}
