import { useEffect, useRef, useState } from 'react'
import { motion, useAnimate, useReducedMotion } from 'motion/react'
import { Gift } from './Icons.jsx'
import Flip from './Flip.jsx'
import Qr from './Qr.jsx'

/*
  Dijital mühür kartı: kâğıt bilet.
  Krem kâğıt, sağda koparılabilir ödül koçanı. Mühürler lastik mühür gibi:
  pürüzlü mürekkep, her biri biraz kayık. Basılınca yukarıdan iner, mürekkep
  bir an dağılıp toplanır, kâğıt hafifçe çöker.
  qr verilirse karta dokununca döner, arkada kasada okutulacak kişisel QR durur.
  intro: ilk açılışta dolu mühürler sırayla basılır (sayfanın tek koreografik anı).
  Pürüzlü mürekkep için App.jsx'teki <InkDefs /> filtresi gerekir.
*/
const tilt = (i) => ((i * 37) % 25) - 12
const nudge = (i) => ({ x: ((i * 53) % 7) - 3, y: ((i * 29) % 5) - 2 })

export default function StampCard({ filled, goal, venue, reward, code, qr, intro = false, size = 'lg' }) {
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = useState(false)
  const [scope, animate] = useAnimate()

  // Bu render'da hangi mühürlerin yeni basıldığını bulmak için önceki sayı
  const prev = useRef(intro ? 0 : filled)
  const from = Math.min(prev.current, filled)
  // Açılıştan sonra basılan her mühürde kâğıt hafifçe çöker, telefon kısa titrer
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current && filled > prev.current) {
      if (!reduce) animate(scope.current, { y: [0, 3, 0], scale: [1, 0.992, 1] }, { duration: 0.32, delay: 0.16, ease: 'easeOut' })
      navigator.vibrate?.(12)
    }
    mounted.current = true
    prev.current = filled
  }, [filled, reduce, animate, scope])

  const regular = goal - 1
  const cols = Math.ceil(regular / 2)
  const count = Math.min(filled, goal)
  const left = goal - count
  const giftOn = filled >= goal

  const ink = (i, icon) => {
    const fresh = i >= from
    const delay = fresh ? (i - from) * (intro ? 0.09 : 0.1) + (intro ? 0.35 : 0) : 0
    const { x, y } = nudge(i)
    return (
      <motion.div
        className="ink"
        style={{ rotate: tilt(i), x, y }}
        initial={fresh && !reduce ? { scale: 1.8, opacity: 0, filter: 'blur(3px)' } : false}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        transition={{
          scale: { type: 'spring', bounce: 0.25, duration: 0.38, delay },
          opacity: { duration: 0.12, delay },
          filter: { duration: 0.5, delay: delay + 0.12 },
        }}
      >
        <svg viewBox="0 0 48 48" className="ink__svg" aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="3.4" />
          <circle cx="24" cy="24" r="16.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <g transform="translate(13 13) scale(0.92)" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {icon}
          </g>
        </svg>
      </motion.div>
    )
  }

  const front = (
    <div className={`bilet bilet--${size}`}>
      <div className="bilet__main">
        <div className="bilet__top">
          <div className="bilet__venue">{venue}</div>
          {code && <div className="bilet__no">No. {code}</div>}
        </div>
        <div className="bilet__grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: regular }, (_, i) => (
            <div key={i} className="slot">{i < filled && ink(i, <CupPaths />)}</div>
          ))}
        </div>
        <div className="bilet__foot">
          <span aria-label={`${count} / ${goal} mühür`}><strong>{count}</strong> / {goal}</span>
          <span>{giftOn ? 'Ödülün hazır' : left === 1 ? 'Sıradaki mühür ödül' : `Ödüle ${left} mühür`}</span>
        </div>
      </div>
      <div className="bilet__stub">
        <div className="bilet__stubtext">
          <span>{goal}. mühürde</span>
          <strong>{reward}</strong>
        </div>
        <div className="slot slot--gift">
          {giftOn ? ink(regular, <GiftPaths />) : <Gift width={22} height={22} />}
        </div>
      </div>
    </div>
  )

  return (
    <div ref={scope} className="cardshell">
      {qr ? (
        <Flip
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          front={front}
          back={
            <div className={`bilet bilet--${size} bilet--back`}>
              <div className="bilet__main bilet__main--qr">
                <Qr value={qr} className="bilet__qr" />
                <div>
                  <div className="bilet__venue">Kasada okut</div>
                  <p className="bilet__backnote">Kasiyer bu kodu tarar, mühür kartına düşer.</p>
                  {code && <div className="bilet__code">{code}</div>}
                </div>
              </div>
            </div>
          }
        />
      ) : front}
    </div>
  )
}

const CupPaths = () => (
  <>
    <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
    <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
    <path d="M8 3.5c0 1 1 1.5 1 2.5M12 3.5c0 1 1 1.5 1 2.5" />
  </>
)
const GiftPaths = () => (
  <>
    <rect x="3.5" y="9" width="17" height="11" rx="2" />
    <path d="M12 9v11M3.5 13h17" />
    <path d="M12 9S10.5 4 8 4.5 7 9 12 9Zm0 0s1.5-5 4-4.5S17 9 12 9Z" />
  </>
)
