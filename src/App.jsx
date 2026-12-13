import { useEffect, useState } from 'react'
import { api } from './api.js'
import Login from './components/Login.jsx'
import Trip from './components/Trip.jsx'
import Finale from './components/Finale.jsx'
import Screens from './components/Screens.jsx'
import Snow from './components/Snow.jsx'

export default function App() {
  const [view, setView] = useState({ status: 'loading' })

  const load = () =>
    api
      .content()
      .then((content) => setView({ status: 'ready', content }))
      .catch((err) => setView({ status: err.status === 401 ? 'login' : 'error' }))

  useEffect(() => {
    load()
  }, [])

  const logout = async () => {
    await api.logout().catch(() => {})
    setView({ status: 'login' })
  }

  if (view.status === 'loading') return <p className="center">Loading…</p>
  if (view.status === 'error') return <p className="center">Something went wrong. Try refreshing.</p>
  if (view.status === 'login') return <Login onDone={load} />

  const { content } = view
  const isAdmin = content.role === 'admin'
  return (
    <main>
      <Snow />
      <nav className="topbar">
        {isAdmin && <span className="badge">Admin</span>}
        <button onClick={logout}>Sign out</button>
      </nav>
      <Screens screens={content.screens} title={content.site.title} />
      {content.trips.map((trip) => (
        <Trip key={trip.id} trip={trip} isAdmin={isAdmin} />
      ))}
      {content.finales.map((finale, i) => (
        <Finale key={i} finale={finale} />
      ))}
    </main>
  )
}
