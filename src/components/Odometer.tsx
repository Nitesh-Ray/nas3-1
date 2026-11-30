import { useEffect, useState } from 'react'

// Odometer: har digit ek 0-9 ki patti hai jo sahi digit par slide hoti hai (CSS transition)
export default function Odometer({ value, className = '' }: { value: number; className?: string }) {
  const [ready, setReady] = useState(false)

  // Pehle frame par 0 dikhao, phir slide shuru (warna animation dikhta hi nahi)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const text = Math.round(value).toLocaleString('en-IN')
  return (
    <span className={`inline-flex ${className}`} role="img" aria-label={text}>
      {text.split('').map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="inline-block overflow-hidden" style={{ height: '1em', lineHeight: 1 }}>
            <span
              className="flex flex-col"
              style={{
                transform: `translateY(${ready ? -Number(ch) : 0}em)`,
                transition: `transform ${1 + i * 0.12}s cubic-bezier(0.16, 1, 0.3, 1)`,
              }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} style={{ height: '1em', lineHeight: 1 }}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden style={{ lineHeight: 1 }}>
            {ch}
          </span>
        ),
      )}
    </span>
  )
}
