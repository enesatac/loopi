import { useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { useStore, formatPhone, normalizePhone, parseMemberQr, canRemoveStamp } from '../store.jsx'
import { useToast } from '../components/Toast.jsx'
import StampCard from '../components/StampCard.jsx'
import QrScanner from '../components/QrScanner.jsx'
import { Search, Plus, Gift, Scan } from '../components/Icons.jsx'

export default function StampDesk() {
  const { state, actions } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [selId, setSelId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [nu, setNu] = useState({ name: '', phone: '' })
  const [scanning, setScanning] = useState(false)

  const results = useMemo(() => {
    const s = q.trim().toLocaleLowerCase('tr-TR')
    if (!s) return state.customers.slice(0, 8)
    const digits = s.replace(/\D/g, '')
    return state.customers.filter(
      (c) => c.code === s || (digits && c.phone.includes(digits)) || c.name.toLocaleLowerCase('tr-TR').includes(s)
    )
  }, [q, state.customers])

  const sel = state.customers.find((c) => c.id === selId) || (results.length === 1 ? results[0] : null)
  const goal = state.venue.stampGoal

  const stamp = (n) => {
    const willFill = sel.stamps + n >= goal
    actions.addStamps(sel.id, n)
    navigator.vibrate?.(15)
    toast(willFill ? `${sel.name} kartını doldurdu, ödül hazır` : `${sel.name} kartına ${n} mühür basıldı`)
  }

  const unstamp = () => {
    const undoesCard = sel.stamps === 0
    if (!actions.removeStamp(sel.id)) return
    toast(undoesCard ? `${sel.name} kartından 1 mühür silindi, dolan kart geri alındı` : `${sel.name} kartından 1 mühür silindi`)
  }

  // Kameradan gelen QR: bu mekanın üyesiyse seç ve tarayıcıyı kapat, değilse sebebini göster
  const onScan = (text) => {
    const r = parseMemberQr(text)
    if (r.error === 'foreign') return 'Bu QR bir Loopi kartına ait değil.'
    if (r.error === 'other-venue') return 'Bu kart başka bir mekana ait.'
    const c = state.customers.find((x) => x.id === r.id)
    if (!c) return 'Bu kartın sahibi üye listesinde yok.'
    setSelId(c.id); setQ(''); setScanning(false)
    navigator.vibrate?.(15)
    toast(`${c.name} bulundu, ${c.stamps}/${goal} mühür`)
    return null
  }

  const addCustomer = (e) => {
    e.preventDefault()
    if (normalizePhone(nu.phone).length !== 10 || nu.name.trim().length < 2) return toast('Ad ve 10 haneli telefon gerekli')
    const id = actions.register(nu)
    setSelId(id); setAdding(false); setNu({ name: '', phone: '' }); setQ('')
    toast('Yeni üye eklendi')
  }

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="h1">Mühür bas</h1>
        <button className="btn btn--ghost" onClick={() => setAdding((v) => !v)}><Plus width={18} height={18} />Yeni üye</button>
      </div>

      {adding && (
        <form className="panel inlineform" onSubmit={addCustomer}>
          <label className="field"><span>Ad</span><input value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} autoFocus /></label>
          <label className="field"><span>Telefon</span><input inputMode="tel" value={nu.phone} onChange={(e) => setNu({ ...nu, phone: e.target.value })} placeholder="532 111 22 33" /></label>
          <button className="btn btn--dark" type="submit">Üyeyi ekle</button>
        </form>
      )}

      <div className="desk">
        <section className="desk__list">
          <div className="desk__search">
            <label className="searchbox">
              <Search />
              <input
                placeholder="Üye kodu, telefon ya da ad"
                value={q}
                onChange={(e) => { setQ(e.target.value); setSelId(null) }}
                aria-label="Üye ara"
              />
            </label>
            <button type="button" className="btn btn--dark desk__scan" onClick={() => setScanning(true)}>
              <Scan width={20} height={20} />QR okut
            </button>
          </div>
          <ul className="people">
            {results.map((c) => (
              <li key={c.id}>
                <button className={sel?.id === c.id ? 'is-on' : ''} onClick={() => setSelId(c.id)}>
                  <span className="avatar">{c.name[0]}</span>
                  <span className="people__main">
                    <strong>{c.name}</strong>
                    <span>Kod {c.code}, {formatPhone(c.phone)}</span>
                  </span>
                  <span className="people__count">{c.rewards > 0 ? <Gift width={16} height={16} /> : `${c.stamps}/${goal}`}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="muted pad">Bu aramayla eşleşen üye yok. Yeni üye olarak ekleyebilirsin.</li>}
          </ul>
        </section>

        <section className="desk__detail">
          {sel ? (
            <>
              {/* Kart dolunca ya da dolma geri alınınca kart sıfırdan çizilsin, dokuz mühür birden "basılmasın" */}
              <StampCard key={`${sel.id}-${sel.completed}`} filled={sel.stamps} goal={goal} venue={sel.name} reward={state.venue.reward} code={sel.code} size="md" />
              <dl className="desk__history" aria-label="Kart geçmişi">
                <div><dt>Dolan kart</dt><dd>{sel.completed}</dd></div>
                <div><dt>Kullanılan ödül</dt><dd>{sel.redeemed}</dd></div>
                <div><dt>Toplam mühür</dt><dd>{sel.totalStamps}</dd></div>
              </dl>
              <div className="desk__actions">
                <button className="btn btn--accent btn--xl" onClick={() => stamp(1)}>Mühür bas</button>
                <button className="btn btn--ghost" onClick={() => stamp(2)}>2 mühür</button>
              </div>
              <button
                className="btn btn--dark btn--block"
                disabled={sel.rewards === 0}
                onClick={() => { actions.redeem(sel.id); toast(`${sel.name} ödülünü kullandı`) }}
              >
                {sel.rewards > 0 ? `Ödülü kullan (${sel.rewards} hazır)` : 'Kullanılacak ödül yok'}
              </button>
              <button type="button" className="desk__undo" onClick={unstamp} disabled={!canRemoveStamp(sel)}>
                {canRemoveStamp(sel) ? 'Fazla basılan mührü sil' : sel.redeemed > 0 ? 'Silinecek mühür yok, ödül kullanıldı' : 'Silinecek mühür yok'}
              </button>
            </>
          ) : (
            <div className="empty">
              <p>Müşterinin kart QR'ını okut, ya da soldan bir üye seç veya kodunu yaz.</p>
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {scanning && <QrScanner onResult={onScan} onClose={() => setScanning(false)} />}
      </AnimatePresence>
    </div>
  )
}
