import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getAuthErrorMessage, signupUser } from '../services/auth.js'

function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSuccess(false)

    const form = event.currentTarget
    const formData = new FormData(form)
    const password = formData.get('password')

    if (password !== formData.get('confirmPassword')) {
      setMessage('Passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      const result = await signupUser({
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phoneNumber: formData.get('phoneNumber'),
        password,
      })
      setMessage(result?.message || 'Account created successfully. You can now log in.')
      setIsSuccess(true)
      form.reset()
      setShowPassword(false)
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
        <h1>Sign Up</h1>
        <p className="login-description">Create an account to get started.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="form-field">
            Full name
            <input name="fullName" type="text" autoComplete="name" minLength="2" maxLength="100" required />
          </label>
          <label className="form-field">
            Email address
            <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label className="form-field">
            Phone number
            <input
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              pattern="[0-9+() -]{7,20}"
              maxLength="20"
              title="Enter a phone number containing 7 to 20 digits, spaces, or +()- characters."
              required
            />
          </label>
          <label className="form-field">
            Password
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength="8"
              maxLength="128"
              required
            />
          </label>
          <label className="form-field">
            Confirm password
            <input
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength="8"
              maxLength="128"
              required
            />
          </label>
          <label className="password-visibility">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show passwords
          </label>
          <button className="button button-primary login-button" type="submit" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </button>
          {message && (
            <p className={isSuccess ? 'success-message' : 'login-message auth-error'} role={isSuccess ? 'status' : 'alert'}>
              {message}
            </p>
          )}
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
        <Link className="back-home" to="/">Back to Home</Link>
      </section>
    </main>
  )
}

export default Signup
