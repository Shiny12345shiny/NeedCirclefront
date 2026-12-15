
import { useEffect, useState } from 'react'
import './Profile.css'
import { apiRequest } from './api'

function Profile({ onBack }) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest('/accounts/profile/')
        setProfile(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  return (
    <div className="profile-page">
      <button className="profile-back" onClick={onBack}>
        ← Back to Home
      </button>

      <div className="profile-card">
        <div className="profile-avatar">N</div>

        <h1>My Profile</h1>
        <p className="profile-subtitle">Your NeedCircle account</p>

        {loading && <p>Loading profile...</p>}

        {error && <p className="profile-error">{error}</p>}

        {profile && (
          <div className="profile-details">
            <div className="profile-row">
              <label>Username</label>
              <p>{profile.username}</p>
            </div>

            <div className="profile-row">
              <label>First Name</label>
              <p>{profile.first_name || '-'}</p>
            </div>

            <div className="profile-row">
              <label>Last Name</label>
              <p>{profile.last_name || '-'}</p>
            </div>

            <div className="profile-row">
              <label>Email</label>
              <p>{profile.email || '-'}</p>
            </div>

            <div className="profile-row">
              <label>Phone</label>
              <p>{profile.phone || '-'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
