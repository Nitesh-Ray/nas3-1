import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/utils'

export type ChibiName =
  | 'accountant'
  | 'industry'
  | 'magnifying'
  | 'narrative'
  | 'seasons'
  | 'sleepy'
  | 'thumbsup'

// Chibi mascot: public/chibi-<name>.png, GSAP se halka tairta hai.
// Image na mile (copy nahi ki) to chupchap gayab ho jata hai, page nahi tootta.
export default function Chibi({
  name,
  size = 180,
  float = true,
  className = '',
}: {
  name: ChibiName
  size?: number
  float?: boolean
  className?: string
}) {
  const ref = useRef<HTMLImageElement>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !float || prefersReducedMotion()) return
    const tween = gsap.to(el, {
      y: -12,
      rotation: 2.5,
      duration: 2.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    })
    return () => {
      tween.kill()
    }
  }, [float, missing])

  if (missing) return null
  return (
    <img
      ref={ref}
      src={`/chibi-${name}.png`}
      width={size}
      alt=""
      aria-hidden
      draggable={false}
      onError={() => setMissing(true)}
      className={`pointer-events-none select-none ${className}`}
    />
  )
}
