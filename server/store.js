import fs from 'node:fs'
import path from 'node:path'

const FLUSH_DELAY_MS = 1000

export function createStore(dataDir) {
  fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true })
  const file = path.join(dataDir, 'state.json')

  let state = { trips: {} }
  try {
    state = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {}

  let timer = null
  let dirty = false

  const flush = () => {
    clearTimeout(timer)
    timer = null
    if (!dirty) return
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(state))
    fs.renameSync(tmp, file)
    dirty = false
  }

  return {
    getPhotos: (tripId) => state.trips[tripId],
    setPhotos(tripId, photos) {
      state.trips[tripId] = photos
      dirty = true
      timer ??= setTimeout(flush, FLUSH_DELAY_MS)
    },
    flush,
  }
}
