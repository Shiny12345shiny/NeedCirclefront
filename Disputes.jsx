
import './Disputes.css'
import { useEffect, useState } from 'react'
import { apiRequest } from './api'

function Disputes({ onBack }) {
    const [disputes, setDisputes] = useState([])
    const [bookingId, setBookingId] = useState('')
    const [reason, setReason] = useState('')
    const [description, setDescription] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(true)

    const [activeTab, setActiveTab] = useState('ALL')
    const [selectedDisputeId, setSelectedDisputeId] = useState(null)

    const [appealReasons, setAppealReasons] = useState({})
    const [appealDetails, setAppealDetails] = useState({})
    const [historyDetails, setHistoryDetails] = useState({})
    const [ownerResponses, setOwnerResponses] = useState({})

    const currentUserId = Number(localStorage.getItem('user_id'))

    async function loadDisputes() {
        try {
            const data = await apiRequest('/disputes/')

            const disputeList = Array.isArray(data)
                ? data
                : data.results || []

            setDisputes(disputeList)

            disputeList.forEach(dispute => {
                loadAppealDetails(dispute.id)
                loadDisputeHistory(dispute.id)
            })
        } catch (err) {
            setMessage(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDisputes()
    }, [])

    async function loadAppealDetails(disputeId) {
        try {
            const data = await apiRequest(
                `/disputes/${disputeId}/appeal/`
            )

            setAppealDetails(prev => ({
                ...prev,
                [disputeId]: data
            }))
        } catch (err) {
            // No appeal submitted yet
        }
    }

    async function loadDisputeHistory(disputeId) {
        try {
            const data = await apiRequest(
                `/disputes/${disputeId}/history/`
            )

            setHistoryDetails(prev => ({
                ...prev,
                [disputeId]: Array.isArray(data)
                    ? data
                    : data.results || []
            }))
        } catch (err) {
            setHistoryDetails(prev => ({
                ...prev,
                [disputeId]: []
            }))
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setMessage('')

        try {
            await apiRequest('/disputes/', {
                method: 'POST',
                body: JSON.stringify({
                    booking: Number(bookingId),
                    reason,
                    description
                })
            })

            setMessage('Dispute submitted successfully!')
            setBookingId('')
            setReason('')
            setDescription('')
            setActiveTab('ALL')

            await loadDisputes()
        } catch (err) {
            setMessage(err.message)
        }
    }

    async function handleOwnerResponse(e, disputeId) {
        e.preventDefault()

        const responseText = ownerResponses[disputeId]

        if (!responseText || !responseText.trim()) {
            setMessage('Please enter your response.')
            return
        }

        try {
            await apiRequest(`/disputes/${disputeId}/owner-response/`, {
                method: 'PATCH',
                body: JSON.stringify({
                    owner_response: responseText
                })
            })

            setMessage('Owner response submitted successfully!')

            setOwnerResponses(prev => ({
                ...prev,
                [disputeId]: ''
            }))

            await loadDisputes()
        } catch (err) {
            setMessage(err.message)
        }
    }

    async function handleEvidenceUpload(e, disputeId) {
        e.preventDefault()

        const form = e.target
        const image = form.elements.evidenceImage.files[0]
        const evidenceDescription =
            form.elements.evidenceDescription.value

        if (!image) {
            setMessage('Please select an image.')
            return
        }

        const formData = new FormData()
        formData.append('image', image)
        formData.append('description', evidenceDescription)

        try {
            await apiRequest(`/disputes/${disputeId}/evidence/`, {
                method: 'POST',
                body: formData
            })

            setMessage('Evidence uploaded successfully!')
            form.reset()
            await loadDisputes()
        } catch (err) {
            setMessage(err.message)
        }
    }

    async function handleAppeal(e, disputeId) {
        e.preventDefault()

        const appealReason = appealReasons[disputeId]

        if (!appealReason || !appealReason.trim()) {
            setMessage('Please enter your appeal reason.')
            return
        }

        try {
            await apiRequest(`/disputes/${disputeId}/appeal/`, {
                method: 'POST',
                body: JSON.stringify({
                    reason: appealReason
                })
            })

            setMessage('Appeal submitted successfully!')

            setAppealReasons(prev => ({
                ...prev,
                [disputeId]: ''
            }))

            await loadAppealDetails(disputeId)
        } catch (err) {
            setMessage(err.message)
        }
    }

    function getCategory(dispute) {
        const status = (dispute.status || '').toUpperCase()

        if (status === 'PENDING') return 'PENDING'

        if (
            status === 'UNDER_REVIEW' ||
            status === 'IN_REVIEW'
        ) {
            return 'UNDER_REVIEW'
        }

        if (status === 'RESOLVED') return 'RESOLVED'
        if (status === 'REJECTED') return 'REJECTED'

        return 'OTHER'
    }

    const tabs = [
        { id: 'ALL', label: 'All Disputes' },
        { id: 'PENDING', label: 'Pending' },
        { id: 'UNDER_REVIEW', label: 'Under Review' },
        { id: 'RESOLVED', label: 'Resolved' },
        { id: 'REJECTED', label: 'Rejected' },
        { id: 'APPEALS', label: 'My Appeals' }
    ]

    const filteredDisputes = disputes.filter(dispute => {
        if (activeTab === 'ALL') return true

        if (activeTab === 'APPEALS') {
            return Boolean(appealDetails[dispute.id])
        }

        return getCategory(dispute) === activeTab
    })

    const selectedDispute = disputes.find(
        dispute => dispute.id === selectedDisputeId
    )

    return (
        <div className="disputes-page">
            <div className="disputes-container">

                <button
                    className="disputes-back"
                    onClick={onBack}
                >
                    ← Back to Home
                </button>

                <h2 className="disputes-title">
                    Dispute Management
                </h2>

                <p className="disputes-subtitle">
                    Manage your disputes and track their progress.
                </p>

                {!selectedDispute && (
                    <>
                        <form
                            className="dispute-form"
                            onSubmit={handleSubmit}
                        >
                            <h3>Raise a New Dispute</h3>

                            <label>Booking ID</label>
                            <input
                                type="number"
                                value={bookingId}
                                onChange={e => setBookingId(e.target.value)}
                                placeholder="Enter booking ID"
                                required
                            />

                            <label>Reason</label>
                            <input
                                type="text"
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                placeholder="Example: Item damaged"
                                maxLength={100}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Explain the problem..."
                                required
                            />

                            <button
                                className="dispute-submit"
                                type="submit"
                            >
                                Submit Dispute
                            </button>
                        </form>

                        {message && (
                            <p className="disputes-message">{message}</p>
                        )}

                        <h3 className="disputes-section-title">
                            Dispute Categories
                        </h3>

                        <div className="dispute-tabs">
                            {tabs.map(tab => {
                                const count = tab.id === 'ALL'
                                    ? disputes.length
                                    : tab.id === 'APPEALS'
                                        ? disputes.filter(d =>
                                            Boolean(appealDetails[d.id])
                                        ).length
                                        : disputes.filter(d =>
                                            getCategory(d) === tab.id
                                        ).length

                                return (
                                    <button
                                        key={tab.id}
                                        className={`dispute-tab ${
                                            activeTab === tab.id ? 'active' : ''
                                        }`}
                                        onClick={() => setActiveTab(tab.id)}
                                    >
                                        {tab.label}
                                        <span>{count}</span>
                                    </button>
                                )
                            })}
                        </div>

                        {loading && <p>Loading disputes...</p>}

                        {!loading && filteredDisputes.length === 0 && (
                            <div className="disputes-empty">
                                <h3>No disputes found</h3>
                                <p>
                                    There are no disputes in this category.
                                </p>
                            </div>
                        )}

                        <div className="dispute-list">
                            {filteredDisputes.map(dispute => (
                                <div
                                    className="dispute-list-card"
                                    key={dispute.id}
                                >
                                    <div>
                                        <h3>Dispute #{dispute.id}</h3>
                                        <p>Booking #{dispute.booking}</p>
                                        <p>{dispute.reason}</p>
                                    </div>

                                    <div className="dispute-list-action">
                                        <span className="dispute-status">
                                            {dispute.status}
                                        </span>

                                        <button
                                            className="dispute-submit"
                                            onClick={() =>
                                                setSelectedDisputeId(dispute.id)
                                            }
                                        >
                                            View Details →
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {selectedDispute && (() => {
                    const dispute = selectedDispute

                    const isOwner =
                        Number(dispute.owner_id) === currentUserId

                    const appeal = appealDetails[dispute.id]
                    const history = historyDetails[dispute.id]

                    return (
                        <div className="dispute-details">

                            <button
                                className="disputes-back"
                                onClick={() => {
                                    setSelectedDisputeId(null)
                                    setMessage('')
                                }}
                            >
                                ← Back to Categories
                            </button>

                            {message && (
                                <p className="disputes-message">{message}</p>
                            )}

                            <div className="dispute-card-header">
                                <h2>Dispute #{dispute.id}</h2>
                                <span className="dispute-status">
                                    {dispute.status}
                                </span>
                            </div>

                            <div className="dispute-section">
                                <h4>Dispute Information</h4>
                                <p>
                                    <strong>Booking ID:</strong> {dispute.booking}
                                </p>
                                <p>
                                    <strong>Reason:</strong> {dispute.reason}
                                </p>
                                <p>
                                    <strong>Description:</strong> {dispute.description}
                                </p>
                            </div>

                            <div className="dispute-section">
                                <h4>Owner Response</h4>

                                {dispute.owner_response ? (
                                    <>
                                        <p>{dispute.owner_response}</p>
                                        <p>
                                            <strong>Responded at:</strong>{' '}
                                            {dispute.owner_responded_at
                                                ? new Date(
                                                    dispute.owner_responded_at
                                                ).toLocaleString()
                                                : 'Not available'}
                                        </p>
                                    </>
                                ) : isOwner ? (
                                    <form
                                        onSubmit={e =>
                                            handleOwnerResponse(e, dispute.id)
                                        }
                                    >
                                        <textarea
                                            value={
                                                ownerResponses[dispute.id] || ''
                                            }
                                            onChange={e =>
                                                setOwnerResponses(prev => ({
                                                    ...prev,
                                                    [dispute.id]: e.target.value
                                                }))
                                            }
                                            placeholder="Enter your response..."
                                            required
                                        />

                                        <button type="submit">
                                            Submit Owner Response
                                        </button>
                                    </form>
                                ) : (
                                    <p>Waiting for owner response.</p>
                                )}
                            </div>

                            <div className="dispute-section">
                                <h4>Evidence Photos</h4>

                                <form
                                    onSubmit={e =>
                                        handleEvidenceUpload(e, dispute.id)
                                    }
                                >
                                    <label>Upload Evidence Photo</label>

                                    <input
                                        type="file"
                                        name="evidenceImage"
                                        accept="image/*"
                                        required
                                    />

                                    <textarea
                                        name="evidenceDescription"
                                        placeholder="Describe this evidence..."
                                        required
                                    />

                                    <button type="submit">
                                        Upload Evidence
                                    </button>
                                </form>

                                {dispute.evidence?.length > 0 ? (
                                    <div className="evidence-grid">
                                        {dispute.evidence.map(evidence => {
                                            const imageUrl =
                                                evidence.image?.startsWith('http')
                                                    ? evidence.image
                                                    : `http://127.0.0.1:8000${evidence.image || ''}`

                                            return (
                                                <div
                                                    className="evidence-card"
                                                    key={evidence.id}
                                                >
                                                    <img
                                                        src={imageUrl}
                                                        alt={
                                                            evidence.description ||
                                                            'Evidence'
                                                        }
                                                    />

                                                    <p>
                                                        <strong>Description:</strong>{' '}
                                                        {evidence.description || 'No description'}
                                                    </p>

                                                    <p>
                                                        <strong>Uploaded by:</strong>{' '}
                                                        {evidence.uploaded_by_name || 'Unknown user'}
                                                    </p>

                                                    <p>
                                                        <strong>Date:</strong>{' '}
                                                        {evidence.created_at
                                                            ? new Date(
                                                                evidence.created_at
                                                            ).toLocaleString()
                                                            : 'Not available'}
                                                    </p>
                                                </div>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <p>No evidence photos uploaded yet.</p>
                                )}
                            </div>

                            {(dispute.status === 'RESOLVED' ||
                                dispute.status === 'REJECTED') && !appeal && (
                                <div className="dispute-section appeal-section">
                                    <h4>Submit an Appeal</h4>

                                    <form
                                        onSubmit={e =>
                                            handleAppeal(e, dispute.id)
                                        }
                                    >
                                        <textarea
                                            value={
                                                appealReasons[dispute.id] || ''
                                            }
                                            onChange={e =>
                                                setAppealReasons(prev => ({
                                                    ...prev,
                                                    [dispute.id]: e.target.value
                                                }))
                                            }
                                            placeholder="Explain why you disagree with the decision..."
                                            required
                                        />

                                        <button type="submit">
                                            Submit Appeal
                                        </button>
                                    </form>
                                </div>
                            )}

                            {appeal && (
                                <div className="dispute-section appeal-details">
                                    <h4>Appeal Details</h4>

                                    <p>
                                        <strong>Status:</strong> {appeal.status}
                                    </p>

                                    <p>
                                        <strong>Admin Remarks:</strong>{' '}
                                        {appeal.admin_remarks || 'Not reviewed yet'}
                                    </p>
                                </div>
                            )}

                            <div className="dispute-section dispute-history">
                                <h4>Status History</h4>

                                {!history && <p>Loading history...</p>}

                                {history?.length === 0 && (
                                    <p>No history available.</p>
                                )}

                                {history?.map(item => (
                                    <div
                                        className="history-item"
                                        key={item.id}
                                    >
                                        <p>
                                            <strong>Previous:</strong>{' '}
                                            {item.old_status || 'Initial'}
                                        </p>

                                        <p>
                                            <strong>New Status:</strong>{' '}
                                            {item.new_status}
                                        </p>

                                        <p>
                                            <strong>Remarks:</strong>{' '}
                                            {item.remarks || 'No remarks'}
                                        </p>

                                        <p>
                                            <strong>Date:</strong>{' '}
                                            {item.created_at
                                                ? new Date(
                                                    item.created_at
                                                ).toLocaleString()
                                                : 'Not available'}
                                        </p>
                                    </div>
                                ))}
                            </div>

                        </div>
                    )
                })()}

            </div>
        </div>
    )
}

export default Disputes
