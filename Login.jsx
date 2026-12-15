
import { useState } from 'react'
import './Login.css'
import { apiRequest } from './api'

function Login({ onBack, onRegister }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setError('')

    const form = new FormData(e.currentTarget)

    const loginData = {
      username: form.get('username').trim(),
      password: form.get('password')
    }

    setLoading(true)

    try {
      const data = await apiRequest('/accounts/login/', {
        method: 'POST',
        body: JSON.stringify(loginData)
      })

      // Save JWT tokens
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)

      // Get logged-in user profile
      const profileData = await apiRequest('/accounts/profile/')

      // Save admin status
      localStorage.setItem(
        'is_staff',
        String(profileData.is_staff)
      )

      // Get user ID from JWT
      const tokenPayload = JSON.parse(
        atob(
          data.access.split('.')[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/')
        )
      )

      localStorage.setItem(
        'user_id',
        String(tokenPayload.user_id)
      )

      alert('Login successful! Welcome to NeedCircle.')
      onBack()

    } catch (err) {
      try {
        const errorData = JSON.parse(err.message)

        setError(
          errorData.message ||
          errorData.detail ||
          'Invalid username or password.'
        )
      } catch {
        setError(err.message || 'Invalid username or password.')
      }

      // Clear saved login data if login/profile fails
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_id')
      localStorage.removeItem('is_staff')

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <button className="back-home" onClick={onBack}>
        ← Back to Home
      </button>

      <div className="login-card">
        <div className="login-logo">N</div>

        <span className="login-tag">WELCOME BACK</span>
        <h1>Welcome to NeedCircle!</h1>

        <p className="login-subtitle">
          Borrow, share and connect with your community.
        </p>

        <form onSubmit={handleLogin}>
          <label>Username</label>
          <input
            type="text"
            name="username"
            placeholder="Enter your username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            required
          />

          {error && (
            <p style={{ color: 'red' }}>{error}</p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login →'}
          </button>
        </form>

        <div className="login-divider">OR</div>

        <p className="register-text">
          Don't have an account?
          <button type="button" onClick={onRegister}>
            Sign Up
          </button>
        </p>
      </div>

      <p className="login-footer">
        Share things. Help people. Build community. ♡
      </p>
    </div>
  )
}

export default Login
