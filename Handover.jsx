
import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './Handover.css'

function Handover({ onBack }) {
    const [handovers, setHandovers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [processingId, setProcessingId] = useState(null)

    const currentUserId = Number(localStorage.getItem('user_id'))

    async function loadHandovers() {
        try {
            const data = await apiRequest('/handover/')
            setHandovers(Array.isArray(data) ? data : data.results || [])
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadHandovers()
    }, [])

    async function handleAction(handoverId, action) {
        setProcessingId(handoverId)
        setError('')

        let url = ''

        if (action === 'confirm') {
            url = `/handover/${handoverId}/confirm/`
        } else if (action === 'return') {
            url = `/handover/${handoverId}/confirm-return/`
        } else if (action === 'return-received') {
            url = `/handover/${handoverId}/confirm-return-received/`
        }

        try {
            await apiRequest(url, {
                method: 'PATCH'
            })

            await loadHandovers()
        } catch (err) {
            setError(err.message)
        } finally {
            setProcessingId(null)
        }
    }

    function getStatusMessage(status) {
        if (status === 'PENDING') {
            return 'Waiting for the owner to hand over the item.'
        }
        if (status === 'HANDED_OVER') {
            return 'The item has been handed over. Return it when finished.'
        }
        if (status === 'RETURN_REQUESTED') {
            return 'Waiting for the owner to confirm the returned item.'
        }
        if (status === 'RETURNED') {
            return 'Item successfully returned. Handover completed!'
        }
        return ''
    }

    if (loading) {
        return (
            <div className="handover-page">
                Loading handover records...
            </div>
        )
    }

    return (
        <div className="handover-page">
            <div className="handover-container">

                <button className="handover-back" onClick={onBack}>
                    ← Back to Home
                </button>

                <h1 className="handover-heading">Product Handover</h1>

                <p className="handover-subtitle">
                    Track item collection and return progress.
                </p>

                {error && (
                    <p className="handover-error">{error}</p>
                )}

                {handovers.length === 0 ? (
                    <div className="handover-empty">
                        No handover records found.
                    </div>
                ) : (
                    <div className="handover-grid">

                        {handovers.map(handover => {

                            const isOwner =
                                Number(handover.owner) === currentUserId

                            const isBorrower =
                                Number(handover.borrower) === currentUserId

                            const isProcessing =
                                processingId === handover.id

                            return (
                                <div className="handover-card" key={handover.id}>

                                    <h3>Handover #{handover.id}</h3>

                                    <div className="handover-info">
                                        <span>Booking ID</span>
                                        <strong>{handover.booking}</strong>
                                    </div>

                                    <div className="handover-info">
                                        <span>Product</span>
                                        <strong>{handover.item_name || 'Item'}</strong>
                                    </div>

                                    <span className="handover-status">
                                        {handover.status?.replaceAll('_', ' ')}
                                    </span>

                                    <p className="handover-message">
                                        {getStatusMessage(handover.status)}
                                    </p>

                                    <div className="handover-actions">

                                        {/* Owner confirms giving the item */}
                                        {isOwner && handover.status === 'PENDING' && (
                                            <button
                                                onClick={() => handleAction(handover.id, 'confirm')}
                                                disabled={isProcessing}
                                            >
                                                {isProcessing ? 'Processing...' : 'Confirm Handover'}
                                            </button>
                                        )}

                                        {/* Borrower requests return */}
                                        {isBorrower && handover.status === 'HANDED_OVER' && (
                                            <button
                                                onClick={() => handleAction(handover.id, 'return')}
                                                disabled={isProcessing}
                                            >
                                                {isProcessing ? 'Processing...' : 'Request Return'}
                                            </button>
                                        )}

                                        {/* Owner confirms receiving returned item */}
                                        {isOwner && handover.status === 'RETURN_REQUESTED' && (
                                            <button
                                                onClick={() => handleAction(handover.id, 'return-received')}
                                                disabled={isProcessing}
                                            >
                                                {isProcessing ? 'Processing...' : 'Confirm Returned'}
                                            </button>
                                        )}

                                    </div>

                                </div>
                            )
                        })}

                    </div>
                )}

            </div>
        </div>
    )
}

export default Handover
