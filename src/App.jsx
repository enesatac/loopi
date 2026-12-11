import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useStore } from './store.jsx'
import Venue from './pages/Venue.jsx'
import Card from './pages/Card.jsx'
import InkDefs from './components/InkDefs.jsx'
import Login from './admin/Login.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import Dashboard from './admin/Dashboard.jsx'
import StampDesk from './admin/StampDesk.jsx'
import Campaigns from './admin/Campaigns.jsx'
import MenuEditor from './admin/MenuEditor.jsx'
import Settings from './admin/Settings.jsx'

export default function App() {
  const { state } = useStore()

  // Mekanın marka rengi tüm arayüze yayılır: generic yapının temeli
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', state.venue.accent)
  }, [state.venue.accent])

  return (
    <>
      <InkDefs />
      <Routes>
        <Route path="/" element={<Venue />} />
        <Route path="/kart" element={<Card />} />
        <Route path="/admin/giris" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="muhur" element={<StampDesk />} />
          <Route path="kampanyalar" element={<Campaigns />} />
          <Route path="menu" element={<MenuEditor />} />
          <Route path="mekan" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
