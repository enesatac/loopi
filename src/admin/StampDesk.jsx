import { useMemo, useState } from 'react'
import { useStore, formatPhone, normalizePhone } from '../store.jsx'
import { useToast } from '../components/Toast.jsx'
import StampCard from '../components/StampCard.jsx'
import { Search, Plus, Gift } from '../components/Icons.jsx'

export default function StampDesk() {
  const { state, actions } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [selId, setSelId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [nu, setNu] = useState({ name: '', phone: '' })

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
          <label className="searchbox">
            <Search />
            <input
              placeholder="Üye kodu, telefon ya da ad"
              value={q}
              onChange={(e) => { setQ(e.target.value); setSelId(null) }}
              aria-label="Üye ara"
            />
          </label>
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
              <StampCard filled={sel.stamps} goal={goal} venue={sel.name} reward={state.venue.reward} code={sel.code} size="md" />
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
            </>
          ) : (
            <div className="empty">
              <p>Mühür basmak için soldan bir üye seç ya da kodunu yaz.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
