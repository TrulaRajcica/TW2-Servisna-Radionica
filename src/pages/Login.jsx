import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { login, selectAuthError, selectAuthStatus } from '../store/authSlice.js'

function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const status = useSelector(selectAuthStatus)
  const errorMessage = useSelector(selectAuthError)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const isSubmitting = status === 'loading'
  const redirectTo = location.state?.from ?? '/devices'

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    try {
      await dispatch(login({ email, password })).unwrap()
      navigate(redirectTo, { replace: true })
    } catch {
      // poruka je vec u stanju
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Prijava</h1>

      {errorMessage && <p role="alert">{errorMessage}</p>}

      <div className="field">
        <label htmlFor="email">Adresa e-pošte</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="password">Lozinka</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
      </div>

      <button type="submit" className="btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Prijava u tijeku…' : 'Prijavi se'}
      </button>
    </form>
  )
}

export default Login