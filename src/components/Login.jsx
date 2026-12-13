import { useState } from 'react'
import { api } from '../api.js'

export default function Login({ onDone }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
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

  const sendCode = (e) => {
    e.preventDefault()
    run(async () => {
      await api.requestCode(email)
      setStep('code')
    })
  }

  const verify = (e) => {
    e.preventDefault()
    run(async () => {
      await api.verify(email, code)
      await onDone()
    })
  }

  return (
    <main className="login">
      <h1>Aoife n Rob Doin Stuff</h1>
      {step === 'email' ? (
        <form onSubmit={sendCode}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </label>
          <button type="submit" disabled={busy}>Send code</button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p>If that email is allowed, a 6-digit code is on its way.</p>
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
          <button type="button" className="link" onClick={() => setStep('email')}>Use a different email</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  )
}
