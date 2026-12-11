import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

/*
  Kasada müşterinin kart QR'ını kamerayla okur.
  Tarayıcının kendi QR okuyucusu (BarcodeDetector) varsa onu, yoksa jsQR'ı kullanır;
  jsQR yalnızca gerektiğinde yüklenir.
  onResult(metin): kabul edilirse null döner (üst bileşen tarayıcıyı kapatır),
  reddedilirse ekranda gösterilecek açıklamayı döner, tarama sürer.
*/
async function makeDecoder() {
  if ('BarcodeDetector' in window) {
    try {
      const formats = await window.BarcodeDetector.getSupportedFormats()
      if (formats.includes('qr_code')) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
        return async (video) => (await detector.detect(video))[0]?.rawValue ?? null
      }
    } catch { /* jsQR'a düş */ }
  }
  const { default: jsQR } = await import('jsqr')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  return async (video) => {
    const w = video.videoWidth
    const h = video.videoHeight
    if (!w || !h) return null
    const scale = Math.min(1, 720 / Math.max(w, h))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data ?? null
  }
}

const MESSAGES = {
  starting: 'Kamera açılıyor…',
  denied: 'Kameraya izin verilmedi. Adres çubuğundaki kamera simgesinden izin verebilir ya da üyeyi kodla arayabilirsin.',
  nocamera: 'Bu cihazda kullanılabilir bir kamera bulunamadı. Üyeyi kod, telefon ya da adla arayabilirsin.',
  insecure: 'Kamera yalnızca güvenli bağlantıda (https) açılıyor. Şimdilik üyeyi kodla arayabilirsin.',
}

export default function QrScanner({ onResult, onClose }) {
  const reduce = useReducedMotion()
  const videoRef = useRef(null)
  const [status, setStatus] = useState('starting')
  const [hint, setHint] = useState('')
  const onResultRef = useRef(onResult)
  useEffect(() => { onResultRef.current = onResult })
  // Kamera kapanma anında dursun, çıkış animasyonunu beklemesin
  const stopRef = useRef(() => {})
  const close = () => { stopRef.current(); onClose() }

  useEffect(() => {
    let stream
    let raf
    let stopped = false
    let last = 0
    let lastText = ''
    const stop = () => {
      stopped = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
    stopRef.current = stop

    async function start() {
      if (!window.isSecureContext) return setStatus('insecure')
      if (!navigator.mediaDevices?.getUserMedia) return setStatus('nocamera')
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      } catch (e) {
        if (!stopped) setStatus(e?.name === 'NotAllowedError' ? 'denied' : 'nocamera')
        return
      }
      if (stopped) { stream.getTracks().forEach((t) => t.stop()); return }

      const video = videoRef.current
      video.srcObject = stream
      await video.play().catch(() => {})
      const decode = await makeDecoder()
      if (stopped) return
      setStatus('scanning')

      const tick = async (t) => {
        if (stopped) return
        if (t - last > 140 && video.readyState >= 2) {
          last = t
          const text = await decode(video).catch(() => null)
          if (stopped) return
          // Aynı yanlış QR her karede tekrar uyarı vermesin
          if (text && text !== lastText) {
            lastText = text
            const problem = onResultRef.current(text)
            if (!problem) return stop()
            setHint(problem)
            navigator.vibrate?.([20, 60, 20])
          }
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    start()
    return stop
  }, [])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { stopRef.current(); onClose() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <motion.div
      className="scanner"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.18 }}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
    >
      <motion.div
        className="scanner__sheet"
        initial={reduce ? false : { y: 24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={reduce ? undefined : { y: 12, opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } }}
        transition={{ type: 'spring', bounce: 0.18, duration: 0.42 }}
      >
        <div className="scanner__head">
          <h2 className="h3" id="scanner-title">Kartın QR'ını okut</h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={close}>Vazgeç</button>
        </div>

        <div className={`scanner__view ${status === 'scanning' ? 'is-live' : ''}`}>
          <video ref={videoRef} muted playsInline aria-hidden="true" />
          {status === 'scanning' ? (
            <div className="scanner__frame" aria-hidden="true"><i /><i /><i /><i /></div>
          ) : (
            <p className="scanner__msg">{MESSAGES[status]}</p>
          )}
        </div>

        <p className={`scanner__hint ${hint ? 'is-warn' : ''}`} role="status">
          {hint || 'Müşteri kartına dokunsun, arkasındaki QR\'ı çerçeveye tutsun.'}
        </p>
      </motion.div>
    </motion.div>
  )
}
