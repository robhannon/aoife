import { useState } from 'react'
import { api } from '../api.js'

export default function Login({ onDone }) {
  const [who, setWho] = useState(null)
  const [adminMode, setAdminMode] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const sendCode = (target) =>
    run(async () => {
      await api.requestCode(target)
      setWho(target)
    })

  const verify = (e) => {
    e.preventDefault()
    run(async () => {
      await api.verify(who, code)
      await onDone()
    })
  }

  const back = () => {
    setWho(null)
    setCode('')
    setError('')
  }

  return (
    <main className="login">
      <h1>Aoife n Rob Doin Stuff</h1>
      {who ? (
        <form onSubmit={verify}>
          <p>A 6-digit code is on its way to the {who === 'admin' ? 'admin' : 'saved'} email.</p>
          <label>
            Code
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
            />
          </label>
          <button type="submit" disabled={busy}>Sign in</button>
          <button type="button" className="link" onClick={back}>Back</button>
        </form>
      ) : adminMode ? (
        <div className="stack">
          <p className="ask">Admin sign in</p>
          <button type="button" className="primary" disabled={busy} onClick={() => sendCode('admin')}>Send admin code</button>
          <button type="button" className="link" onClick={() => setAdminMode(false)}>Back</button>
        </div>
      ) : (
        <div className="stack">
          <p className="ask">Are you Aoife?</p>
          <button type="button" className="primary" disabled={busy} onClick={() => sendCode('guest')}>Yes, I'm Aoife</button>
          <button type="button" className="link" onClick={() => setAdminMode(true)}>Not Aoife? Admin sign in</button>
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  )
}
