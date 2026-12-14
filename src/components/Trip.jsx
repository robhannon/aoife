import Gallery from './Gallery.jsx'

export default function Trip({ trip, isAdmin }) {
  return (
    <section className="trip">
      <p className="date">{trip.date}</p>
      <h2>{trip.title}</h2>
      <Gallery tripId={trip.id} initialPhotos={trip.photos} isAdmin={isAdmin} />
      <div className="story">
        {trip.text.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}
