import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectAllBookings, cancelBooking } from '../store/bookingSlice';
import './MyBookings.css';

function MyBookings() {
  const dispatch = useDispatch();
  const bookings = useSelector(selectAllBookings);
  const [filterTab, setFilterTab] = useState('ALL');
  const [confirmingCancelId, setConfirmingCancelId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const counts = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'CONFIRMED').length;
    const cancelled = bookings.filter((b) => b.status === 'CANCELLED').length;
    return { total: bookings.length, confirmed, cancelled };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (filterTab === 'ALL') return bookings;
    return bookings.filter((b) => b.status === filterTab);
  }, [bookings, filterTab]);

  const handleConfirmCancel = useCallback(
    (booking) => {
      dispatch(cancelBooking(booking.id));
      setConfirmingCancelId(null);
      setFeedbackMessage(
        `Booking ${booking.reference} cancelled. Seats (${booking.seats.join(', ')}) have been released.`
      );
    },
    [dispatch]
  );

  return (
    <div className="my-bookings-page">
      <div className="bookings-container">
        <div className="bookings-header">
          <div>
            <h1>🎟️ My Cinema Bookings</h1>
            <p>Review your active e-tickets, show details, or manage cancellations.</p>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Booking status filter">
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'ALL'}
              className={`tab-btn ${filterTab === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterTab('ALL')}
            >
              All ({counts.total})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'CONFIRMED'}
              className={`tab-btn ${filterTab === 'CONFIRMED' ? 'active' : ''}`}
              onClick={() => setFilterTab('CONFIRMED')}
            >
              Confirmed ({counts.confirmed})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterTab === 'CANCELLED'}
              className={`tab-btn ${filterTab === 'CANCELLED' ? 'active' : ''}`}
              onClick={() => setFilterTab('CANCELLED')}
            >
              Cancelled ({counts.cancelled})
            </button>
          </div>
        </div>

        {feedbackMessage && (
          <div className="booking-status-banner" role="status" aria-live="polite">
            <span>✅ {feedbackMessage}</span>
            <button
              type="button"
              className="dismiss-banner-btn"
              onClick={() => setFeedbackMessage('')}
              aria-label="Dismiss message"
            >
              ✕
            </button>
          </div>
        )}

        {filteredBookings.length === 0 ? (
          <div className="empty-bookings-box">
            <span className="empty-ticket-icon" aria-hidden="true">
              🎟️
            </span>
            <h3>No {filterTab !== 'ALL' ? filterTab.toLowerCase() : ''} bookings found</h3>
            <p>
              You don&apos;t have any bookings in this section yet. Discover live movies and reserve
              your seats!
            </p>
            <Link to="/movies" className="browse-movies-cta">
              Browse Movies &amp; Book Now
            </Link>
          </div>
        ) : (
          <div className="tickets-grid">
            {filteredBookings.map((b) => {
              const isCancelled = b.status === 'CANCELLED';
              const isConfirming = confirmingCancelId === b.id;

              return (
                <article
                  key={b.id || b.reference}
                  className={`ticket-card ${isCancelled ? 'ticket-cancelled' : ''}`}
                >
                  <div className="ticket-stub">
                    {b.moviePoster ? (
                      <img src={b.moviePoster} alt={b.movieTitle} className="ticket-poster" />
                    ) : (
                      <div className="ticket-poster-placeholder" aria-hidden="true">
                        🎬
                      </div>
                    )}
                    <div className="stub-info">
                      <span className="stub-genre">{b.genre || 'Cinema'}</span>
                      <span className="stub-lang">{b.language || 'English'}</span>
                    </div>
                  </div>

                  <div className="ticket-body">
                    <div className="ticket-top-row">
                      <div>
                        <span className="ticket-reference-tag">Ref: {b.reference}</span>
                        <h2 className="ticket-movie-title">{b.movieTitle}</h2>
                      </div>
                      <span className={`status-pill ${isCancelled ? 'cancelled' : 'confirmed'}`}>
                        {isCancelled ? 'Cancelled' : 'Confirmed'}
                      </span>
                    </div>

                    <div className="ticket-info-grid">
                      <div className="info-cell">
                        <span className="label">Date &amp; Showtime</span>
                        <span className="val highlight-date">
                          📅 {b.date} • 🕒 {b.showtime}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="label">Seats ({b.seatCount || b.seats?.length})</span>
                        <span className="val highlight-seats">
                          💺 {Array.isArray(b.seats) ? b.seats.join(', ') : b.seats}
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="label">Booked For</span>
                        <span className="val">
                          👤 {b.customer?.name} ({b.customer?.phone})
                        </span>
                      </div>

                      <div className="info-cell">
                        <span className="label">Estimated Total</span>
                        <span className="val highlight-price">₹{b.totalAmount}</span>
                      </div>
                    </div>

                    <div className="ticket-footer-row">
                      <span className="booked-timestamp">
                        Booked on {new Date(b.createdAt).toLocaleDateString()} at{' '}
                        {new Date(b.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>

                      {!isCancelled ? (
                        isConfirming ? (
                          <div className="inline-cancel-confirm" role="group" aria-label="Confirm cancellation">
                            <span className="confirm-prompt">Release seats?</span>
                            <button
                              type="button"
                              className="confirm-yes-btn"
                              onClick={() => handleConfirmCancel(b)}
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              className="confirm-no-btn"
                              onClick={() => setConfirmingCancelId(null)}
                            >
                              Keep Ticket
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="cancel-booking-btn"
                            onClick={() => setConfirmingCancelId(b.id)}
                            title="Cancel this booking and release seats"
                          >
                            Cancel Booking
                          </button>
                        )
                      ) : (
                        <span className="cancelled-note">Seats released to cinema</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
