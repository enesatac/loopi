import { useState } from 'react'
import { useStore, DAYS } from '../store.jsx'
import { useToast } from '../components/Toast.jsx'
import StampCard from '../components/StampCard.jsx'

const SWATCHES = ['#FF6A55', '#F2A93B', '#5BA67C', '#4F86E8', '#9A6BE0', '#E8577E']

export default function Settings() {
  const { state, actions } = useStore()
  const toast = useToast()
  const v = state.venue
  const [pw, setPw] = useState('')
  const set = (k) => (e) => actions.updateVenue({ [k]: e.target.value })
  const setHour = (i, patch) => actions.updateVenue({ hours: v.hours.map((h, j) => (j === i ? { ...h, ...patch } : h)) })

  return (
    <div className="page">
      <div className="page__head"><h1 className="h1">Mekan</h1></div>
      <p className="muted page__intro">Loopi her mekana uyar: ad, renk ve sadakat kuralı buradan değişir.</p>

      <div className="cols cols--form">
        <div className="stack">
          <section className="panel form">
            <h2 className="h3">Genel bilgiler</h2>
            <label className="field"><span>Mekan adı</span><input value={v.name} onChange={set('name')} /></label>
            <label className="field"><span>Kısa tanıtım</span><input value={v.tagline} onChange={set('tagline')} /></label>
            <label className="field"><span>Hakkında</span><textarea rows={3} value={v.about} onChange={set('about')} /></label>
            <label className="field"><span>Adres</span><input value={v.address} onChange={set('address')} /></label>
            <div className="two">
              <label className="field"><span>Telefon</span><input value={v.phone} onChange={set('phone')} /></label>
              <label className="field"><span>Instagram</span><input value={v.instagram} onChange={set('instagram')} /></label>
            </div>
          </section>

          <section className="panel">
            <h2 className="h3">Çalışma saatleri</h2>
            <ul className="hoursedit">
              {v.hours.map((h, i) => (
                <li key={i}>
                  <span>{DAYS[i]}</span>
                  <input type="time" value={h.open} disabled={h.closed} onChange={(e) => setHour(i, { open: e.target.value })} aria-label={`${DAYS[i]} açılış`} />
                  <input type="time" value={h.close} disabled={h.closed} onChange={(e) => setHour(i, { close: e.target.value })} aria-label={`${DAYS[i]} kapanış`} />
                  <label className="check"><input type="checkbox" checked={h.closed} onChange={(e) => setHour(i, { closed: e.target.checked })} /><span>Kapalı</span></label>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="stack">
          <section className="panel form">
            <h2 className="h3">Sadakat kartı</h2>
            <StampCard filled={Math.min(4, v.stampGoal - 1)} goal={v.stampGoal} venue={v.name} reward={v.reward} size="md" />
            <div className="field">
              <span>Marka rengi</span>
              <div className="swatches">
                {SWATCHES.map((c) => (
                  <button key={c} className={`swatch ${v.accent === c ? 'is-on' : ''}`} style={{ background: c }} onClick={() => actions.updateVenue({ accent: c })} aria-label={`Renk ${c}`} />
                ))}
                <label className="swatch swatch--custom" aria-label="Özel renk">
                  <input type="color" value={v.accent} onChange={set('accent')} />
                </label>
              </div>
            </div>
            <label className="field">
              <span>Kaç mühürde ödül: {v.stampGoal}</span>
              <input type="range" min="5" max="12" value={v.stampGoal} onChange={(e) => actions.updateVenue({ stampGoal: Number(e.target.value) })} />
            </label>
            <label className="field"><span>Ödül</span><input value={v.reward} onChange={set('reward')} /></label>
          </section>

          <section className="panel form">
            <h2 className="h3">Güvenlik</h2>
            <label className="field"><span>Yeni yönetici şifresi</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></label>
            <button className="btn btn--dark" disabled={pw.length < 4} onClick={() => { actions.setAdminPassword(pw); setPw(''); toast('Şifre güncellendi') }}>Şifreyi güncelle</button>
          </section>

          <section className="panel form">
            <h2 className="h3">Demo verisi</h2>
            <p className="muted">Tüm üyeleri, kampanyaları ve menüyü başlangıç haline döndürür.</p>
            <button className="btn btn--ghost" onClick={() => { if (confirm('Tüm demo verisi sıfırlansın mı?')) { actions.resetDemo(); toast('Demo verisi sıfırlandı') } }}>Demo verisini sıfırla</button>
          </section>
        </div>
      </div>
    </div>
  )
}
