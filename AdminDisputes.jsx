
import { useEffect, useState } from 'react'
import { apiRequest, MEDIA_BASE_URL } from './api'
import './AdminDisputes.css'

function AdminDisputes({ onBack }) {
  const [disputes, setDisputes] = useState([])
  const [appeals, setAppeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [remarks, setRemarks] = useState({})
  const [appealRemarks, setAppealRemarks] = useState({})
  const [updating, setUpdating] = useState(null)
  const [activeTab, setActiveTab] = useState('DISPUTES')

  async function loadDisputes() {
    try {
      setLoading(true)
      setError('')

      const [disputeData, appealData] = await Promise.all([
        apiRequest('/disputes/admin/'),
        apiRequest('/disputes/appeals/admin/')
      ])

      setDisputes(
        Array.isArray(disputeData) ? disputeData : disputeData.results || []
      )

      setAppeals(
        Array.isArray(appealData) ? appealData : appealData.results || []
      )

    } catch (err) {
      setError(err.message || 'Unable to load admin data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDisputes()
  }, [])

  async function updateDispute(disputeId, newStatus) {
    const adminRemarks = remarks[disputeId] || ''

    if (
      (newStatus === 'RESOLVED' || newStatus === 'REJECTED') &&
      !adminRemarks.trim()
    ) {
      alert('Please enter admin remarks before making the final decision.')
      return
    }

    try {
      setUpdating(disputeId)

      await apiRequest('/disputes/admin/', {
        method: 'PATCH',
        body: JSON.stringify({
          dispute_id: disputeId,
          status: newStatus,
          admin_remarks: adminRemarks
        })
      })

      alert('Dispute updated successfully!')
      await loadDisputes()

    } catch (err) {
      alert(err.message || 'Unable to update dispute.')
    } finally {
      setUpdating(null)
    }
  }

  async function reviewAppeal(appealId, newStatus) {
    const adminRemarksText = appealRemarks[appealId] || ''

    if (!adminRemarksText.trim()) {
      alert('Please enter admin remarks before reviewing the appeal.')
      return
    }

    try {
      setUpdating(`appeal-${appealId}`)

     await apiRequest('/disputes/appeals/admin/', {
        method: 'PATCH',
        body: JSON.stringify({
          appeal_id: appealId,
          status: newStatus,
          admin_remarks: adminRemarksText
        })
      })

      alert(`Appeal ${newStatus.toLowerCase()} successfully!`)
      await loadDisputes()

    } catch (err) {
      alert(err.message || 'Unable to review appeal.')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="admin-disputes-page">

      <button className="admin-back-button" onClick={onBack}>
        ← Back to Home
      </button>

      <div className="admin-disputes-header">
        <span>ADMIN PANEL</span>
        <h1>Dispute Management</h1>
        <p>Review complaints, evidence, appeals and make decisions.</p>
      </div>

      <div className="admin-dispute-tabs">
        <button
          className={activeTab === 'DISPUTES' ? 'active' : ''}
          onClick={() => setActiveTab('DISPUTES')}
        >
          Disputes ({disputes.length})
        </button>

        <button
          className={activeTab === 'APPEALS' ? 'active' : ''}
          onClick={() => setActiveTab('APPEALS')}
        >
          Appeals ({appeals.length})
        </button>
      </div>

      {loading && <p>Loading admin data...</p>}
      {error && <p className="admin-error">{error}</p>}

      {!loading && !error && activeTab === 'DISPUTES' && (
        <>
          {disputes.length === 0 && (
            <p className="admin-empty">No disputes available.</p>
          )}

          <div className="admin-disputes-list">
            {disputes.map(dispute => (
              <div className="admin-dispute-card" key={dispute.id}>

                <div className="admin-dispute-top">
                  <h3>Dispute #{dispute.id}</h3>
                  <span className={`admin-status ${String(dispute.status).toLowerCase()}`}>
                    {dispute.status}
                  </span>
                </div>

                <p><strong>Booking ID:</strong> {
                  typeof dispute.booking === 'object'
                    ? dispute.booking?.id
                    : dispute.booking
                }</p>

                <p><strong>Reason:</strong> {dispute.reason || 'Not provided'}</p>

                <p><strong>Description:</strong></p>
                <p>{dispute.description || 'No description provided.'}</p>

                <div className="admin-response">
                  <strong>Owner Response</strong>
                  <p>{dispute.owner_response || 'No response submitted yet.'}</p>
                </div>

                <div className="admin-evidence">
                  <h3>Uploaded Evidence</h3>

                  {dispute.evidence?.length > 0 ? (
                    <div className="admin-evidence-list">
                      {dispute.evidence.map(item => {
                        const imageUrl = item.image?.startsWith('http')
                          ? item.image
                          : `${MEDIA_BASE_URL}${item.image || ''}`

                        return (
                          <div className="admin-evidence-card" key={item.id}>

                            {item.image && (
                              <a href={imageUrl} target="_blank" rel="noreferrer">
                                <img
                                  src={imageUrl}
                                  alt="Dispute evidence"
                                  className="admin-evidence-image"
                                />
                              </a>
                            )}

                            <p>
                              <strong>Description:</strong>{' '}
                              {item.description || 'No description'}
                            </p>

                            <p>
                              <strong>Uploaded by:</strong>{' '}
                              {item.uploaded_by_name || 'User'}
                            </p>

                            <p>
                              <strong>Uploaded at:</strong>{' '}
                              {item.created_at
                                ? new Date(item.created_at).toLocaleString()
                                : 'Not available'}
                            </p>

                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p>No evidence images uploaded.</p>
                  )}
                </div>

                <div className="admin-remarks">
                  <label>Admin Remarks</label>
                  <textarea
                    value={remarks[dispute.id] ?? dispute.admin_remarks ?? ''}
                    onChange={e => setRemarks(prev => ({
                      ...prev,
                      [dispute.id]: e.target.value
                    }))}
                    placeholder="Enter your decision or remarks..."
                  />
                </div>

                <div className="admin-dispute-actions">

                  <button
                    onClick={() => updateDispute(dispute.id, 'UNDER_REVIEW')}
                    disabled={updating === dispute.id}
                  >
                    Under Review
                  </button>

                  <button
                    className="resolve-button"
                    onClick={() => updateDispute(dispute.id, 'RESOLVED')}
                    disabled={updating === dispute.id}
                  >
                    Resolve
                  </button>

                  <button
                    className="reject-button"
                    onClick={() => updateDispute(dispute.id, 'REJECTED')}
                    disabled={updating === dispute.id}
                  >
                    Reject
                  </button>

                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && !error && activeTab === 'APPEALS' && (
        <div className="admin-disputes-list">

          {appeals.length === 0 && (
            <p className="admin-empty">No appeals submitted yet.</p>
          )}

          {appeals.map(appeal => (
            <div className="admin-dispute-card" key={appeal.id}>

              <div className="admin-dispute-top">
                <h3>Appeal #{appeal.id}</h3>
                <span className={`admin-status ${String(appeal.status).toLowerCase()}`}>
                  {appeal.status}
                </span>
              </div>

              <p><strong>Dispute ID:</strong> {appeal.dispute}</p>

              <p><strong>Submitted by:</strong> {
                appeal.submitted_by_name || appeal.submitted_by || 'User'
              }</p>

              <p><strong>Appeal Reason:</strong></p>
              <p>{appeal.reason || 'No reason provided.'}</p>

              <p>
                <strong>Current Admin Remarks:</strong>{' '}
                {appeal.admin_remarks || 'Not reviewed yet'}
              </p>

              {appeal.status === 'PENDING' && (
                <>
                  <div className="admin-remarks">
                    <label>Admin Remarks</label>
                    <textarea
                      value={appealRemarks[appeal.id] || ''}
                      onChange={e => setAppealRemarks(prev => ({
                        ...prev,
                        [appeal.id]: e.target.value
                      }))}
                      placeholder="Enter your appeal decision..."
                    />
                  </div>

                  <div className="admin-dispute-actions">

                    <button
                      className="resolve-button"
                      onClick={() => reviewAppeal(appeal.id, 'APPROVED')}
                      disabled={updating === `appeal-${appeal.id}`}
                    >
                      Approve Appeal
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => reviewAppeal(appeal.id, 'REJECTED')}
                      disabled={updating === `appeal-${appeal.id}`}
                    >
                      Reject Appeal
                    </button>

                  </div>
                </>
              )}

            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default AdminDisputes
