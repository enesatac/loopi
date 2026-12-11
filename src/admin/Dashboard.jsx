import { Link } from 'react-router-dom'
import { useStore, liveCampaigns, timeAgo } from '../store.jsx'
import Countdown from '../components/Countdown.jsx'

const WEEK = 7 * 864e5

export default function Dashboard() {
  const { state } = useStore()
  const { customers, activity, campaigns } = state
  const since = Date.now() - WEEK
  // Silinen mühürler haftalık sayıdan düşülür
  const weekStamps = activity
    .filter((a) => (a.type === 'stamp' || a.type === 'unstamp') && a.t > since)
    .reduce((s, a) => s + (a.type === 'unstamp' ? -1 : a.n || 1), 0)
  const weekRedeem = activity.filter((a) => a.type === 'redeem' && a.t > since).length
  const subs = customers.filter((c) => c.subscribed).length
  const live = liveCampaigns(campaigns)
  const byId = Object.fromEntries(customers.map((c) => [c.id, c]))
  const close = [...customers].filter((c) => c.stamps >= state.venue.stampGoal - 2 || c.rewards > 0).slice(0, 5)

  const verb = (a) =>
    ({ stamp: `${a.n || 1} mühür aldı`, reward: 'kartını doldurdu', redeem: 'ödülünü kullandı', join: 'karta katıldı', unstamp: 'kartından 1 mühür silindi' })[a.type]

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="h1">Özet</h1>
        <Link to="/admin/muhur" className="btn btn--accent">Mühür bas</Link>
      </div>

      <div className="stats">
        <div className="stat"><span>Üye</span><strong>{customers.length}</strong></div>
        <div className="stat"><span>Bu hafta basılan mühür</span><strong>{weekStamps}</strong></div>
        <div className="stat"><span>Bu hafta kullanılan ödül</span><strong>{weekRedeem}</strong></div>
        <div className="stat"><span>Kampanya abonesi</span><strong>{subs}</strong></div>
      </div>

      <div className="cols">
        <section className="panel">
          <h2 className="h3">Son hareketler</h2>
          <ul className="feed">
            {activity.slice(0, 8).map((a) => (
              <li key={a.id}>
                <span className={`feed__dot feed__dot--${a.type}`} />
                <span className="feed__text"><strong>{byId[a.customerId]?.name || 'Silinmiş üye'}</strong> {verb(a)}</span>
                <span className="feed__time">{timeAgo(a.t)}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="stack">
          <section className="panel">
            <h2 className="h3">Ödüle yakın</h2>
            {close.length === 0 && <p className="muted">Şimdilik ödüle yakın kimse yok.</p>}
            <ul className="rows">
              {close.map((c) => (
                <li key={c.id}>
                  <span>{c.name}</span>
                  <span className="muted">{c.rewards > 0 ? `${c.rewards} ödül bekliyor` : `${c.stamps}/${state.venue.stampGoal}`}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <h2 className="h3">Yayındaki kampanyalar</h2>
            <ul className="rows">
              {live.map((c) => (
                <li key={c.id}>
                  <span>{c.title}</span>
                  <span className="muted">{c.type === 'flash' ? <Countdown to={c.endsAt} /> : 'Sürekli'}</span>
                </li>
              ))}
            </ul>
            <Link to="/admin/kampanyalar" className="link">Kampanyaları yönet</Link>
          </section>
        </div>
      </div>
    </div>
  )
}
