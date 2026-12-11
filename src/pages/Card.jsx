import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useStore, liveCampaigns, normalizePhone, memberQr } from '../store.jsx'
import StampCard from '../components/StampCard.jsx'
import Countdown from '../components/Countdown.jsx'
import { Bell, Bolt, Gift } from '../components/Icons.jsx'

export default function Card() {
  const { me } = useStore()
  return (
    <div className="cardpage">
      <header className="cardpage__top wrap">
        <Link to="/" className="back">Mekan sayfası</Link>
      </header>
      <main className="wrap cardpage__main">{me ? <MyCard /> : <Join />}</main>
    </div>
  )
}

function Join() {
  const { state, actions, signIn } = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const existing = normalizePhone(phone).length >= 10 ? actions.findByPhone(phone) : null

  const submit = (e) => {
    e.preventDefault()
    const p = normalizePhone(phone)
    if (p.length !== 10) return setError('Telefon numarası 10 haneli olmalı, örneğin 532 111 22 33.')
    if (!existing && name.trim().length < 2) return setError('Kartın üzerinde görünecek bir ad yaz.')
    signIn(actions.register({ name, phone }))
  }

  return (
    <div className="join">
      <h1 className="h1">{state.venue.name} mühür kartı</h1>
      <p className="lead">
        Her siparişte bir mühür, {state.venue.stampGoal}. mühürde {state.venue.reward.toLocaleLowerCase('tr-TR')}. Uygulama indirmen gerekmiyor.
      </p>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span>Telefon numaran</span>
          <input inputMode="tel" autoComplete="tel" placeholder="532 111 22 33" value={phone} onChange={(e) => { setPhone(e.target.value); setError('') }} />
        </label>
        <AnimatePresence initial={false}>
          {!existing && (
            <motion.label
              className="field"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            >
              <span>Adın</span>
              <input autoComplete="given-name" placeholder="Deniz" value={name} onChange={(e) => { setName(e.target.value); setError('') }} />
            </motion.label>
          )}
        </AnimatePresence>
        {existing && <p className="hint">Tekrar hoş geldin {existing.name.split(' ')[0]}. Kartında {existing.stamps} mühür var.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn--accent btn--block" type="submit">{existing ? 'Kartımı aç' : 'Kartımı oluştur'}</button>
      </form>
      <p className="fineprint">Demo için kayıtlı bir numara: 532 111 22 33</p>
    </div>
  )
}

function MyCard() {
  const { state, actions, me, signOut } = useStore()
  const { venue } = state
  const live = liveCampaigns(state.campaigns)
  const left = venue.stampGoal - me.stamps

  // Ödül kazanıldığı an kutlama
  const prevRewards = useRef(me.rewards)
  const [celebrate, setCelebrate] = useState(false)
  useEffect(() => {
    if (me.rewards > prevRewards.current) {
      setCelebrate(true)
      navigator.vibrate?.(30)
      const t = setTimeout(() => setCelebrate(false), 4000)
      prevRewards.current = me.rewards
      return () => clearTimeout(t)
    }
    prevRewards.current = me.rewards
  }, [me.rewards])

  return (
    <div className="mycard">
      <div className="mycard__hello">
        <h1 className="h1">Merhaba {me.name.split(' ')[0]}</h1>
        <p className="lead">
          {left === venue.stampGoal ? 'Kartın hazır. İlk mühür bir sonraki siparişinde.' : `Ödüle ${left} mühür kaldı.`}
        </p>
      </div>

      <StampCard key={me.completed} filled={me.stamps} goal={venue.stampGoal} venue={venue.name} reward={venue.reward} code={me.code} qr={memberQr(me)} />
      <p className="mycard__tip">Kartına dokun, arkasındaki QR'ı kasada okut. Üye kodun ya da telefon numaran da yeter.</p>

      <AnimatePresence>
        {celebrate && (
          <motion.div
            className="celebrate"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
          >
            <Gift width={28} height={28} />
            <div><strong>Kart doldu</strong><span>{venue.reward}. Kasada kodunu göstermen yeterli.</span></div>
          </motion.div>
        )}
      </AnimatePresence>

      {me.rewards > 0 && (
        <div className="ticket">
          <Gift />
          <div>
            <strong>{me.rewards > 1 ? `${me.rewards} ödül hazır` : 'Ödülün hazır'}</strong>
            <span>{venue.reward}. Kasada kodunu ({me.code}) söyle.</span>
          </div>
        </div>
      )}

      <div className="panel">
        <label className="switchrow">
          <span className="switchrow__icon"><Bell /></span>
          <span className="switchrow__text">
            <strong>Kampanyalardan haberdar ol</strong>
            <span>Anlık kampanya başladığında sana haber verelim.</span>
          </span>
          <input type="checkbox" className="switch" checked={me.subscribed} onChange={() => actions.toggleSubscribe(me.id)} />
        </label>
      </div>

      {live.length > 0 && (
        <section className="mycard__offers">
          <h2 className="h3">Bugün geçerli</h2>
          <ul className="minioffers">
            {live.map((c) => (
              <li key={c.id}>
                <div>
                  <strong>{c.title}</strong>
                  <span>{c.desc}</span>
                </div>
                {c.type === 'flash' && (
                  <span className="minioffers__time"><Bolt width={14} height={14} /><Countdown to={c.endsAt} /></span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mycard__stats">
        <div><strong>{me.completed}</strong><span>dolan kart</span></div>
        <div><strong>{me.redeemed}</strong><span>kullanılan ödül</span></div>
        <div><strong>{me.totalStamps}</strong><span>toplam mühür</span></div>
      </div>

      <button className="link" onClick={signOut}>Bu cihazda kartımdan çık</button>
    </div>
  )
}
