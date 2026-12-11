import { useState } from 'react'
import { useStore } from '../store.jsx'
import { useToast } from '../components/Toast.jsx'
import Countdown, { useNow } from '../components/Countdown.jsx'
import { Trash, Bolt } from '../components/Icons.jsx'

const DURATIONS = [
  { v: 1, label: '1 saat' },
  { v: 3, label: '3 saat' },
  { v: 6, label: '6 saat' },
  { v: 'eod', label: 'Gün sonuna kadar' },
]

export default function Campaigns() {
  const { state, actions } = useStore()
  const toast = useToast()
  const now = useNow(5000)
  const [form, setForm] = useState({ title: '', desc: '', type: 'flash', dur: 3, notify: true })
  const subs = state.customers.filter((c) => c.subscribed).length

  const create = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast('Kampanyaya bir başlık ver')
    let endsAt
    if (form.type === 'flash') {
      if (form.dur === 'eod') { const d = new Date(); d.setHours(23, 59, 0, 0); endsAt = d.getTime() }
      else endsAt = Date.now() + form.dur * 3600e3
    }
    const c = { id: Math.random().toString(36).slice(2, 9), type: form.type, title: form.title.trim(), desc: form.desc.trim(), endsAt, active: true, createdAt: Date.now() }
    actions.setCampaigns([c, ...state.campaigns])
    toast(form.notify ? `Kampanya yayında, ${subs} aboneye duyuruldu` : 'Kampanya yayında')
    setForm({ ...form, title: '', desc: '' })
  }

  const update = (id, patch) => actions.setCampaigns(state.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const remove = (id) => { actions.setCampaigns(state.campaigns.filter((c) => c.id !== id)); toast('Kampanya silindi') }

  return (
    <div className="page">
      <div className="page__head"><h1 className="h1">Kampanyalar</h1></div>

      <div className="cols cols--form">
        <form className="panel form" onSubmit={create}>
          <h2 className="h3">Yeni kampanya</h2>
          <div className="segmented segmented--block" role="radiogroup" aria-label="Kampanya türü">
            {[['flash', 'Anlık'], ['standing', 'Sürekli']].map(([v, l]) => (
              <button type="button" key={v} role="radio" aria-checked={form.type === v} className={form.type === v ? 'is-on is-solid' : ''} onClick={() => setForm({ ...form, type: v })}>
                <span>{l}</span>
              </button>
            ))}
          </div>
          <label className="field"><span>Başlık</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Yağmurlu günlere sıcak çikolata %20" /></label>
          <label className="field"><span>Açıklama</span><textarea rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Müşterinin göreceği kısa açıklama" /></label>
          {form.type === 'flash' && (
            <label className="field">
              <span>Ne kadar sürsün</span>
              <select value={form.dur} onChange={(e) => setForm({ ...form, dur: e.target.value === 'eod' ? 'eod' : Number(e.target.value) })}>
                {DURATIONS.map((d) => <option key={d.v} value={d.v}>{d.label}</option>)}
              </select>
            </label>
          )}
          <label className="check">
            <input type="checkbox" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} />
            <span>{subs} aboneye duyur</span>
          </label>
          <button className="btn btn--accent btn--block" type="submit">Kampanyayı yayınla</button>
        </form>

        <section className="panel">
          <h2 className="h3">Tüm kampanyalar</h2>
          <ul className="camps">
            {state.campaigns.map((c) => {
              const expired = c.type === 'flash' && c.endsAt <= now
              return (
                <li key={c.id} className={!c.active || expired ? 'is-off' : ''}>
                  <div className="camps__main">
                    <div className="camps__title">
                      {c.type === 'flash' && <Bolt width={15} height={15} />}
                      <strong>{c.title}</strong>
                    </div>
                    <span className="muted">
                      {c.type === 'flash' ? (expired ? 'Süresi doldu' : <>Bitmesine <Countdown to={c.endsAt} /></>) : 'Sürekli kampanya'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    className="switch"
                    checked={c.active && !expired}
                    disabled={expired}
                    onChange={() => update(c.id, { active: !c.active })}
                    aria-label={`${c.title} yayında`}
                  />
                  <button className="iconbtn" onClick={() => remove(c.id)} aria-label={`${c.title} kampanyasını sil`}><Trash /></button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
