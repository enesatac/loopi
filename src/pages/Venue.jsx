import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useStore, openStatus, price, liveCampaigns, DAYS, todayIndex } from '../store.jsx'
import StampCard from '../components/StampCard.jsx'
import Countdown, { useNow } from '../components/Countdown.jsx'
import { Bolt, Clock, Pin, Phone } from '../components/Icons.jsx'

export default function Venue() {
  const { state, me } = useStore()
  const { venue, menu, campaigns } = state
  const now = useNow(30e3)
  const status = openStatus(venue.hours)
  const live = liveCampaigns(campaigns, now)
  const flash = live.filter((c) => c.type === 'flash').sort((a, b) => a.endsAt - b.endsAt)
  const standing = live.filter((c) => c.type === 'standing')
  const [cat, setCat] = useState(menu[0]?.id)
  const current = menu.find((m) => m.id === cat) || menu[0]

  return (
    <div className="site">
      <header className="topbar">
        <div className="wrap topbar__inner">
          <a href="#top" className="brand">{venue.name}</a>
          <nav className="topbar__links" aria-label="Sayfa içi">
            <a href="#kampanyalar">Kampanyalar</a>
            <a href="#menu">Menü</a>
            <a href="#bilgi">Saatler ve adres</a>
          </nav>
          <Link to="/kart" className="btn btn--dark btn--sm">{me ? 'Kartım' : 'Kartını aç'}</Link>
        </div>
      </header>

      {flash[0] && (
        <a href="#kampanyalar" className="flashbar">
          <Bolt width={16} height={16} />
          <span className="flashbar__text">{flash[0].title}</span>
          <span className="flashbar__time"><Countdown to={flash[0].endsAt} /></span>
        </a>
      )}

      <main id="top">
        <section className="hero wrap">
          <div className="hero__copy">
            <span className={`status ${status.open ? 'status--open' : ''}`}>
              <span className="status__dot" />{status.label}
            </span>
            <h1 className="display">{venue.name}</h1>
            <p className="lead">{venue.tagline}</p>
            <p className="hero__about">{venue.about}</p>
            <div className="hero__actions">
              <Link to="/kart" className="btn btn--accent">{me ? 'Kartıma git' : 'Mühür kartını aç'}</Link>
              <a href="#menu" className="btn btn--ghost">Menüye bak</a>
            </div>
          </div>
          <div className="hero__card">
            <StampCard
              intro
              filled={me ? me.stamps : 7}
              goal={venue.stampGoal}
              venue={venue.name}
              reward={venue.reward}
            />
            <p className="hero__cardnote">
              {me
                ? `Merhaba ${me.name.split(' ')[0]}, ${venue.stampGoal - me.stamps} mühür kaldı.`
                : `Her siparişte bir mühür. ${venue.stampGoal}. mühürde ${venue.reward.toLocaleLowerCase('tr-TR')}.`}
            </p>
          </div>
        </section>

        <section id="kampanyalar" className="section wrap">
          <h2 className="h2">Şu an geçerli</h2>
          {live.length === 0 && <p className="muted">Şu an aktif kampanya yok. Kartını açarsan yenisi geldiğinde haber veririz.</p>}
          <div className="offers">
            {flash.map((c) => (
              <article key={c.id} className="offer offer--flash">
                <div className="offer__meta">
                  <span className="chip chip--butter"><Bolt width={14} height={14} />Anlık</span>
                  <span className="offer__time"><Clock width={15} height={15} /><Countdown to={c.endsAt} /> kaldı</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </article>
            ))}
            {standing.map((c) => (
              <article key={c.id} className="offer">
                <div className="offer__meta"><span className="chip">Her zaman</span></div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section wrap how">
          <h2 className="h2">Kart nasıl işliyor</h2>
          <ol className="steps">
            <li><strong>Kartını aç</strong><span>Adın ve telefon numaranla, uygulama indirmeden.</span></li>
            <li><strong>Kasada kodunu söyle</strong><span>Her siparişte kartına bir mühür basılır.</span></li>
            <li><strong>{venue.stampGoal}. mühürde ödül</strong><span>{venue.reward}. Kart sıfırlanır, döngü yeniden başlar.</span></li>
          </ol>
        </section>

        <section id="menu" className="section wrap">
          <div className="menuhead">
            <h2 className="h2">Menü</h2>
            <div className="segmented" role="tablist" aria-label="Menü kategorileri">
              {menu.map((m) => (
                <button
                  key={m.id}
                  role="tab"
                  aria-selected={m.id === current?.id}
                  className={m.id === current?.id ? 'is-on' : ''}
                  onClick={() => setCat(m.id)}
                >
                  {m.id === current?.id && (
                    <motion.span layoutId="seg" className="segmented__pill" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />
                  )}
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.ul
              key={current?.id}
              className="menulist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {current?.items.map((it) => (
                <li key={it.id}>
                  <div>
                    <div className="menulist__name">{it.name}</div>
                    {it.desc && <div className="menulist__desc">{it.desc}</div>}
                  </div>
                  <div className="menulist__price">{price(it.price)}</div>
                </li>
              ))}
              {current?.items.length === 0 && <li className="muted">Bu kategoride henüz ürün yok.</li>}
            </motion.ul>
          </AnimatePresence>
        </section>

        <section id="bilgi" className="section wrap info">
          <div>
            <h2 className="h2">Saatler</h2>
            <ul className="hours">
              {venue.hours.map((h, i) => (
                <li key={i} className={i === todayIndex() ? 'is-today' : ''}>
                  <span>{DAYS[i]}</span>
                  <span>{h.closed ? 'Kapalı' : `${h.open} – ${h.close}`}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h2">Bize ulaş</h2>
            <ul className="contact">
              <li>
                <Pin />
                <a href={`https://maps.google.com/?q=${encodeURIComponent(venue.address)}`} target="_blank" rel="noreferrer">{venue.address}</a>
              </li>
              <li><Phone /><a href={`tel:${venue.phone.replace(/\s/g, '')}`}>{venue.phone}</a></li>
              {venue.instagram && (
                <li>
                  <span className="contact__at">@</span>
                  <a href={`https://instagram.com/${venue.instagram}`} target="_blank" rel="noreferrer">{venue.instagram}</a>
                </li>
              )}
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <span>{venue.name}</span>
        <span className="footer__loopi">
          <span className="loopi-mark" aria-hidden />Loopi ile çalışıyor
          <Link to="/admin" className="footer__admin">Yönetim</Link>
        </span>
      </footer>
    </div>
  )
}
