import { useRef, useState } from 'react'
import { api } from '../api.js'

const STATUS_TEXT = { saving: 'Saving…', saved: 'Saved', error: 'Save failed', uploading: 'Uploading…' }

export default function Gallery({ tripId, initialPhotos, isAdmin }) {
  const [photos, setPhotos] = useState(initialPhotos)
  const [status, setStatus] = useState('')
  const [overIndex, setOverIndex] = useState(null)
  const [fileOver, setFileOver] = useState(false)
  const dragFrom = useRef(null)
  const latest = useRef(initialPhotos)
  const timer = useRef(null)

  const persist = (next) => {
    latest.current = next
    setPhotos(next)
    setStatus('saving')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      api
        .savePhotos(tripId, latest.current)
        .then(() => setStatus('saved'))
        .catch(() => setStatus('error'))
    }, 500)
  }

  const addFiles = async (files) => {
    const images = [...files].filter((f) => f.type.startsWith('image/'))
    if (!images.length) return
    setStatus('uploading')
    try {
      const added = []
      for (const file of images) {
        const { src } = await api.upload(file)
        added.push({ src, caption: 'ADD CAPTION HERE' })
      }
      persist([...latest.current, ...added])
    } catch (err) {
      setStatus('error')
    }
  }

  const move = (to) => {
    const from = dragFrom.current
    dragFrom.current = null
    setOverIndex(null)
    if (from === null || from === to) return
    const next = [...latest.current]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    persist(next)
  }

  const setCaption = (index, caption) => {
    const next = latest.current.map((p, i) => (i === index ? { ...p, caption } : p))
    latest.current = next
    setPhotos(next)
  }

  if (!isAdmin) {
    return (
      <div className="gallery">
        {photos.map((photo) => (
          <figure key={photo.src} className="card static">
            <img src={photo.src} alt={photo.caption} />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="gallery">
        {photos.map((photo, i) => (
          <figure
            key={photo.src}
            className={`card ${overIndex === i ? 'over' : ''}`}
            draggable
            onDragStart={() => (dragFrom.current = i)}
            onDragOver={(e) => {
              if (dragFrom.current !== null) {
                e.preventDefault()
                setOverIndex(i)
              }
            }}
            onDragLeave={() => setOverIndex(null)}
            onDrop={(e) => {
              e.preventDefault()
              move(i)
            }}
          >
            <img src={photo.src} alt={photo.caption} draggable={false} />
            <input
              className="caption"
              value={photo.caption}
              aria-label="Caption"
              onChange={(e) => setCaption(i, e.target.value)}
              onBlur={() => persist(latest.current)}
            />
            <button className="remove" onClick={() => persist(latest.current.filter((_, j) => j !== i))} aria-label="Remove photo">
              ×
            </button>
          </figure>
        ))}
        <label
          className={`card slot ${fileOver ? 'over' : ''}`}
          onDragOver={(e) => {
            if (dragFrom.current === null) {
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
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            hidden
            onChange={(e) => {
              addFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
      </div>
      <p className="status" data-status={status} role="status">{STATUS_TEXT[status] || ''}</p>
    </>
  )
}
