
import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './MyBookings.css'

function MyBookings({ onBack }) {
    const [bookings, setBookings] = useState([])
    const [handovers, setHandovers] = useState([])
    const [filterStatus, setFilterStatus] = useState('ALL')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [processingId, setProcessingId] = useState(null)

    const currentUserId = Number(localStorage.getItem('user_id'))

    const filteredBookings = filterStatus === 'ALL'
        ? bookings
        : bookings.filter(booking => booking.status === filterStatus)

    useEffect(() => {
        loadBookings()
    }, [])

    async function loadBookings() {
        try {
            const data = await apiRequest('/bookings/')
            const bookingList = Array.isArray(data) ? data : data.results || []
            setBookings(bookingList)

            const handoverData = await apiRequest('/handover/')
            setHandovers(
                Array.isArray(handoverData)
                    ? handoverData
                    : handoverData.results || []
            )
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleCreateHandover(bookingId) {
        setProcessingId(bookingId)
        setError('')

        try {
            await apiRequest('/handover/', {
                method: 'POST',
                body: JSON.stringify({
                    booking_id: bookingId
                })
            })

            await loadBookings()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    async function handleResponse(id, newStatus) {
        setProcessingId(id)
        setError('')

        try {
            await apiRequest(`/bookings/${id}/response/`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus })
            })

            await loadBookings()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    async function handleCancel(id) {
        setProcessingId(id)
        setError('')

        try {
            await apiRequest(`/bookings/${id}/cancel/`, {
                method: 'PATCH'
            })

            await loadBookings()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this booking?'
        )

        if (!confirmed) return

        setProcessingId(id)
        setError('')

        try {
            await apiRequest(`/bookings/${id}/delete/`, {
                method: 'DELETE'
            })

            await loadBookings()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    if (loading) {
        return <div className="bookings-page">Loading bookings...</div>
    }

    return (
        <div className="bookings-page">

            <button onClick={onBack}>← Back to Home</button>

            <h1>My Bookings</h1>

            <div className="booking-filters">
                {['ALL', 'PENDING', 'ACCEPTED', 'COMPLETED', 'REJECTED', 'CANCELLED'].map(status => (
                    <button
                        key={status}
                        className={filterStatus === status ? 'active' : ''}
                        onClick={() => setFilterStatus(status)}
                    >
                        {status === 'ALL' ? 'All Bookings' : status}
                    </button>
                ))}
            </div>

            <p>Manage your item booking requests.</p>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {filteredBookings.length === 0 ? (
                <div className="empty-bookings">
                    <h3>No bookings yet</h3>
                    <p>Your booking requests will appear here.</p>
                </div>
            ) : (
                <div className="bookings-list">

                    {filteredBookings.map(booking => {

                        const isOwner =
                            Number(booking.owner_id) === currentUserId

                        const isBorrower =
                            Number(booking.borrower) === currentUserId

                        const hasHandover = handovers.some(
                            handover => Number(handover.booking) === Number(booking.id)
                        )

                        return (
                            <div className="booking-card" key={booking.id}>

                                <h3>{booking.item_name || `Item #${booking.item}`}</h3>

                                <small className="request-label">Booking Request</small>

                                <p className="request-id">
                                    Request ID: #{booking.id}
                                </p>

                                <p>
                                    <strong>Item:</strong>{' '}
                                    {booking.item_name || booking.item}
                                </p>

                                <p>
                                    <strong>Start Date:</strong> {booking.start_date}
                                </p>

                                <p>
                                    <strong>End Date:</strong> {booking.end_date}
                                </p>

                                <span className={`booking-status ${booking.status?.toLowerCase()}`}>
                                    {booking.status}
                                </span>

                                {isBorrower && booking.status === 'ACCEPTED' && (
                                    <div className="owner-contact">
                                        <h4>Owner Contact Details</h4>

                                        <p>
                                            <strong>Name:</strong>{' '}
                                            {booking.owner_name || 'Not available'}
                                        </p>

                                        <p>
                                            <strong>Phone:</strong>{' '}
                                            {booking.owner_phone ? (
                                                <a href={`tel:${booking.owner_phone}`}>
                                                    {booking.owner_phone}
                                                </a>
                                            ) : 'Not available'}
                                        </p>

                                        <p>
                                            Contact the owner to arrange product collection.
                                        </p>
                                    </div>
                                )}

                                {/* Borrower creates handover */}
                                {isBorrower &&
                                    booking.status === 'ACCEPTED' &&
                                    !hasHandover && (
                                        <div className="booking-actions">
                                            <button
                                                onClick={() => handleCreateHandover(booking.id)}
                                                disabled={processingId === booking.id}
                                            >
                                                {processingId === booking.id
                                                    ? 'Creating...'
                                                    : 'Create Handover'}
                                            </button>
                                        </div>
                                    )}

                                {isBorrower && hasHandover && (
                                    <p>Handover already created. Check Product Handover.</p>
                                )}

                                {/* Owner accepts or rejects */}
                                {isOwner && booking.status === 'PENDING' && (
                                    <div className="booking-actions">
                                        <button
                                            onClick={() => handleResponse(booking.id, 'ACCEPTED')}
                                            disabled={processingId === booking.id}
                                        >
                                            Accept
                                        </button>

                                        <button
                                            onClick={() => handleResponse(booking.id, 'REJECTED')}
                                            disabled={processingId === booking.id}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}

                                {/* Borrower cancels booking */}
                                {isBorrower &&
                                    ['PENDING', 'ACCEPTED'].includes(booking.status) && (
                                        <div className="booking-actions">
                                            <button
                                                onClick={() => handleCancel(booking.id)}
                                                disabled={processingId === booking.id}
                                            >
                                                Cancel Booking
                                            </button>
                                        </div>
                                    )}

                                {/* Delete completed, rejected or cancelled bookings */}
                                {['COMPLETED', 'REJECTED', 'CANCELLED'].includes(booking.status) && (
                                    <div className="booking-actions">
                                        <button
                                            onClick={() => handleDelete(booking.id)}
                                            disabled={processingId === booking.id}
                                        >
                                            {processingId === booking.id ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </div>
                                )}

                            </div>
                        )
                    })}

                </div>
            )}

        </div>
    )
}

export default MyBookings
