
import { useState } from 'react'
import './Register.css'
import { apiRequest } from './api'

function Register({ onBack, onLogin }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleRegister(e) {
    e.preventDefault()

    setError('')
    setSuccess('')

    const form = new FormData(e.currentTarget)

    const fullName = form.get('fullName').trim()
    const nameParts = fullName.split(/\s+/)

    const password = form.get('password')
    const confirmPassword = form.get('confirmPassword')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const userData = {
      username: form.get('username').trim(),
      first_name: nameParts[0],
      last_name: nameParts.slice(1).join(' '),
      email: form.get('email').trim(),
      phone: form.get('phone').trim(),
      password: password
    }

    setLoading(true)

    try {
      const data = await apiRequest('/accounts/register/', {
        method: 'POST',
        body: JSON.stringify(userData)
      })

      setSuccess('Registration successful! You can now login.')
      e.target.reset()

      console.log('Registration response:', data)

    } catch (err) {
      let errorMessage = err.message

      try {
        const errorData = JSON.parse(err.message)

        errorMessage = Object.entries(errorData)
          .map(([field, messages]) =>
            `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
          )
          .join(' | ')
      } catch {
        // Keep the original error message
      }

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <button className="register-back" onClick={onBack}>
        ← Back to Home
      </button>

      <div className="register-card">
        <div className="register-logo">N</div>

        <span className="register-tag">JOIN OUR COMMUNITY</span>
        <h1>Create your account</h1>

        <p className="register-subtitle">
          Start sharing, borrowing and helping your community.
        </p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            required
          />

          <label>Username</label>
          <input
            name="username"
            type="text"
            placeholder="Choose a username"
            required
          />

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>
          <input
            name="phone"
            type="tel"
            placeholder="Enter your phone number"
            required
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            placeholder="Create a password"
            required
          />

          <label>Confirm Password</label>
          <input
            name="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            required
          />

          {error && (
            <p style={{ color: 'red' }}>{error}</p>
          )}

          {success && (
            <p style={{ color: 'green' }}>{success}</p>
          )}

          <button
            className="register-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <div className="register-divider">OR</div>

        <p className="register-login-text">
          Already have an account?
          <button type="button" onClick={onLogin}>
            Login
          </button>
        </p>
      </div>

      <p className="register-footer">
        Share things. Help people. Build community. ♡
      </p>
    </div>
  )
}

export default Register
