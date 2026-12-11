import { useMemo } from 'react'
import QRCode from 'qrcode'

// Müşterinin kişisel QR'ı; kasada taranır
export default function Qr({ value, className }) {
  const { size, d } = useMemo(() => {
    const q = QRCode.create(value, { errorCorrectionLevel: 'M' })
    const n = q.modules.size
    let path = ''
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (q.modules.data[y * n + x]) path += `M${x} ${y}h1v1h-1z`
      }
    }
    return { size: n, d: path }
  }, [value])

  return (
    <svg className={className} viewBox={`-2 -2 ${size + 4} ${size + 4}`} role="img" aria-label="Kişisel QR kodun" shapeRendering="crispEdges">
      <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  )
}
