import { useEffect, useRef } from 'react'
import { Tree, Ornament } from './Ornaments.jsx'

function Screen({ screen, title, first }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      el?.classList.add('in')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in')
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const paragraphs = Array.isArray(screen.text) ? screen.text : screen.text ? [screen.text] : []

  return (
    <section ref={ref} className={`screen ${first ? 'first' : ''}`}>
      <div className="screen-inner">
        {first && <h1 className="brand">{title}</h1>}
        {screen.heading && <h2>{screen.heading}</h2>}
        {first && <Tree />}
        {screen.image && <img className="screen-image" src={screen.image} alt={screen.alt || ''} />}
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {!first && !screen.image && !screen.heading && <Ornament />}
        {first && (
          <p className="cue" role="img" aria-label="Scroll down">
            ↓
          </p>
        )}
      </div>
    </section>
  )
}

export default function Screens({ screens, title }) {
  return (
    <div className="screens">
      {screens.map((screen, i) => (
        <Screen key={i} screen={screen} title={title} first={i === 0} />
      ))}
    </div>
  )
}
