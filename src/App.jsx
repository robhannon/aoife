import { site, trips, finale } from './content.js'
import Trip from './components/Trip.jsx'
import Finale from './components/Finale.jsx'

export default function App() {
  return (
    <main>
      <header className="hero">
        <h1>{site.title}</h1>
        <p className="subtitle">{site.subtitle}</p>
        <p className="intro">{site.intro}</p>
      </header>
      {trips.map((trip) => (
        <Trip key={trip.id} trip={trip} />
      ))}
      <Finale finale={finale} />
    </main>
  )
}
