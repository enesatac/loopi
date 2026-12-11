import { motion, useReducedMotion } from 'motion/react'

// Dokununca dönen kart. Ön ve arka yüz aynı ızgara hücresinde durur, yükseklik büyük olana göre.
export default function Flip({ flipped, onFlip, front, back }) {
  const reduce = useReducedMotion()
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFlip() }
  }
  return (
    <div className="flip" role="button" tabIndex={0} aria-pressed={flipped} onClick={onFlip} onKeyDown={onKey}>
      <span className="sr">{flipped ? 'Kartın önünü göster' : 'QR kodunu göster'}</span>
      <motion.div
        className="flip__inner"
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.22, duration: 0.75 }}
      >
        <div className="flip__face" aria-hidden={flipped}>{front}</div>
        <div className="flip__face flip__face--back" aria-hidden={!flipped}>{back}</div>
      </motion.div>
    </div>
  )
}
