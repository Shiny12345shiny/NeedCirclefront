import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './BookingRequests.css'

function BookingRequests({ onBack }) {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [processingId, setProcessingId] = useState(null)

    const currentUserId = Number(localStorage.getItem('user_id'))

    useEffect(() => {
        loadRequests()
    }, [])

    async function loadRequests() {
        try {
            const data = await apiRequest('/bookings/')
            const allBookings = Array.isArray(data) ? data : data.results || []
        console.log('All bookings:', allBookings)
console.log('Current user ID:', currentUserId)
            setBookings(
                allBookings.filter(
                    booking => Number(booking.owner_id) === currentUserId
                )
            )
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleResponse(id, status) {
        setProcessingId(id)
        setError('')

        try {
            await apiRequest(`/bookings/${id}/response/`, {
                method: 'PATCH',
                body: JSON.stringify({ status })
            })

            await loadRequests()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    return (
        <div className="booking-requests-page">

            <button className="back-button" onClick={onBack}>
                ← Back to Home
            </button>

            <h1>Booking Requests</h1>

            <p className="page-description">
                Manage requests from people who want to borrow your items.
            </p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {loading ? (
                <p>Loading requests...</p>
            ) : bookings.length === 0 ? (
                <div className="empty-requests">
                    <h3>No booking requests yet</h3>
                    <p>Requests for your items will appear here.</p>
                </div>
            ) : (
                <div className="requests-list">

                    {bookings.map(booking => (
                        <div className="request-card" key={booking.id}>

                            <h3>
                                {booking.item_name || `Item #${booking.item}`}
                            </h3>

                            <span className="request-label">
                                Booking Request
                            </span>

                            <p>Request ID: #{booking.id}</p>
                            <p>Requested by: User #{booking.borrower}</p>
                            <p>Start Date: {booking.start_date}</p>
                            <p>End Date: {booking.end_date}</p>

                            <span className={`booking-status ${booking.status?.toLowerCase()}`}>
                                {booking.status}
                            </span>

                            {booking.status === 'PENDING' && (
                                <div className="booking-actions">

                                    <button
                                        onClick={() => handleResponse(booking.id, 'ACCEPTED')}
                                        disabled={processingId === booking.id}
                                    >
                                        {processingId === booking.id ? 'Processing...' : 'Accept'}
                                    </button>

                                    <button
                                        onClick={() => handleResponse(booking.id, 'REJECTED')}
                                        disabled={processingId === booking.id}
                                    >
                                        Reject
                                    </button>

                                </div>
                            )}

                        </div>
                    ))}

                </div>
            )}

        </div>
    )
}

export default BookingRequests