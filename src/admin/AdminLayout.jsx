import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { AUTH_KEY, isAuthed } from './Login.jsx'
import { Grid, Stamp, Bolt, List, Store, Out, External } from '../components/Icons.jsx'

const links = [
  { to: '/admin', end: true, label: 'Özet', icon: Grid },
  { to: '/admin/muhur', label: 'Mühür bas', icon: Stamp },
  { to: '/admin/kampanyalar', label: 'Kampanyalar', icon: Bolt },
  { to: '/admin/menu', label: 'Menü', icon: List },
  { to: '/admin/mekan', label: 'Mekan', icon: Store },
]

export default function AdminLayout() {
  const { state } = useStore()
  const nav = useNavigate()
  if (!isAuthed()) return <Navigate to="/admin/giris" replace />

  const logout = () => { try { sessionStorage.removeItem(AUTH_KEY) } catch { /* */ } nav('/admin/giris') }

  return (
    <div className="admin">
      <aside className="side">
        <div className="side__brand">
          <span className="loopi-mark" aria-hidden />
          <div><strong>Loopi</strong><span>{state.venue.name}</span></div>
        </div>
        <nav className="side__nav" aria-label="Yönetim">
          {links.map(({ to, end, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'is-on' : '')}>
              <Icon /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="side__foot">
          <a href="/" target="_blank" rel="noreferrer"><External /><span>Mekan sayfası</span></a>
          <button onClick={logout}><Out /><span>Çıkış</span></button>
        </div>
      </aside>
      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  )
}
