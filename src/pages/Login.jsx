import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getAuthErrorMessage, loginUser } from '../services/auth.js'

function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSuccess(false)
    setIsLoading(true)

    const formData = new FormData(event.currentTarget)

    try {
      await loginUser({
        email: formData.get('email'),
        password: formData.get('password'),
      })
      navigate('/', { replace: true })
    } catch (error) {
      setMessage(getAuthErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Link className="brand login-brand" to="/">
          Train Reservation
        </Link>
        <h1>Login</h1>
        <p className="login-description">Enter your email and password.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="form-field">
            Email address
            <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label className="form-field">
            Password
            <input name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" maxLength="128" required />
          </label>
          <label className="password-visibility">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>
          <button className="button button-primary login-button" type="submit" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
          {message && (
            <p className={isSuccess ? 'success-message' : 'login-message auth-error'} role={isSuccess ? 'status' : 'alert'}>
              {message}
            </p>
          )}
        </form>
        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
        <Link className="back-home" to="/">Back to Home</Link>
      </section>
    </main>
  )
}

export default Login