import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useAnimation } from 'motion/react'
import { useStore } from '../store.jsx'

export const AUTH_KEY = 'loopi:admin'
export const isAuthed = () => { try { return sessionStorage.getItem(AUTH_KEY) === '1' } catch { return false } }

export default function Login() {
  const { state } = useStore()
  const nav = useNavigate()
  const shake = useAnimation()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (u.trim() === state.admin.username && p === state.admin.password) {
      try { sessionStorage.setItem(AUTH_KEY, '1') } catch { /* */ }
      nav('/admin')
    } else {
      setError('Kullanıcı adı veya şifre hatalı.')
      shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.35 } })
    }
  }

  return (
    <div className="login">
      <motion.form className="login__box" onSubmit={submit} animate={shake}>
        <div className="login__brand"><span className="loopi-mark" aria-hidden />Loopi</div>
        <h1 className="h2">{state.venue.name} yönetim</h1>
        <label className="field">
          <span>Kullanıcı adı</span>
          <input autoComplete="username" value={u} onChange={(e) => { setU(e.target.value); setError('') }} autoFocus />
        </label>
        <label className="field">
          <span>Şifre</span>
          <input type="password" autoComplete="current-password" value={p} onChange={(e) => { setP(e.target.value); setError('') }} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn--dark btn--block" type="submit">Giriş yap</button>
        <p className="fineprint">Demo: admin / loopi</p>
      </motion.form>
      <Link to="/" className="back back--center">Mekan sayfasına dön</Link>
    </div>
  )
}
