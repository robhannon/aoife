import { useRef, useState } from 'react'

let nextId = 0
const withId = (photo) => ({ id: `p${nextId++}`, ...photo })

export default function Gallery({ initialPhotos }) {
  const [photos, setPhotos] = useState(() => initialPhotos.map(withId))
  const [overId, setOverId] = useState(null)
  const [fileOver, setFileOver] = useState(false)
  const dragId = useRef(null)

  const addFiles = (files) => {
    const added = [...files]
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => withId({ src: URL.createObjectURL(f), caption: 'ADD CAPTION HERE' }))
    if (added.length) setPhotos((prev) => [...prev, ...added])
  }

  const reorder = (targetId) => {
    const from = dragId.current
    dragId.current = null
    setOverId(null)
    if (!from || from === targetId) return
    setPhotos((prev) => {
      const next = prev.filter((p) => p.id !== from)
      const moved = prev.find((p) => p.id === from)
      const at = next.findIndex((p) => p.id === targetId)
      next.splice(at, 0, moved)
      return next
    })
  }

  const remove = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id))

  return (
    <div className="gallery">
      {photos.map((photo) => (
        <figure
          key={photo.id}
          className={`card ${overId === photo.id ? 'over' : ''}`}
          draggable
          onDragStart={() => (dragId.current = photo.id)}
          onDragOver={(e) => {
            if (dragId.current) {
              e.preventDefault()
              setOverId(photo.id)
            }
          }}
          onDragLeave={() => setOverId(null)}
          onDrop={(e) => {
            e.preventDefault()
            reorder(photo.id)
          }}
        >
          <img src={photo.src} alt={photo.caption} draggable={false} />
          <figcaption>{photo.caption}</figcaption>
          <button className="remove" onClick={() => remove(photo.id)} aria-label="Remove photo">
            ×
          </button>
        </figure>
      ))}
      <label
        className={`card slot ${fileOver ? 'over' : ''}`}
        onDragOver={(e) => {
          if (!dragId.current) {
            e.preventDefault()
            setFileOver(true)
          }
        }}
        onDragLeave={() => setFileOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setFileOver(false)
          addFiles(e.dataTransfer.files)
        }}
      >
        <span>ADD PHOTO HERE</span>
        <small>drag a photo in, or click</small>
        <input
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
    </div>
  )
}
