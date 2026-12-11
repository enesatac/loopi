import { useEffect, useState } from 'react'

export function useNow(interval = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}

export default function Countdown({ to }) {
  const now = useNow()
  const left = Math.max(0, to - now)
  const h = Math.floor(left / 3600e3)
  const m = Math.floor((left % 3600e3) / 60e3)
  const s = Math.floor((left % 60e3) / 1000)
  const pad = (n) => String(n).padStart(2, '0')
  return (
    <span className="countdown" aria-label={`${h} saat ${m} dakika kaldı`}>
      {h > 0 && <>{pad(h)}<i>:</i></>}{pad(m)}<i>:</i>{pad(s)}
    </span>
  )
}
