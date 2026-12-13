export default function Finale({ finale }) {
  return (
    <section className="finale">
      <p className="date">{finale.date}</p>
      <h2>{finale.title}</h2>
      <p className="finale-text">{finale.text}</p>
      <ol className="stops">
        {finale.stops.map((stop, i) => (
          <li key={i}>
            <strong>{stop.place}</strong>
            <span>{stop.note}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
