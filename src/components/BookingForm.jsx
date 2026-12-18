import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useBooking } from '../hooks/useBooking';
import { useAuth } from '../hooks/useAuth';
import { addBooking, selectBookedSeatsForSlot } from '../store/bookingSlice';
import { validateBookingForm, normalizeIndianPhone } from '../utils/validation';
import { validateSeatSelection, generateBookingReference } from '../utils/movieHelpers';
import './BookingForm.css';

const EMPTY_SEATS = [];

function BookingForm({ movie }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const {
    todayStr,
    selectedDate,
    setSelectedDate,
    selectedShowtime,
    setSelectedShowtime,
    selectedSeats,
    customerInfo,
    updateCustomerInfo,
    setCustomerInfo,
    pricing,
    resetBooking,
  } = useBooking();

  const bookedSeats = useSelector((state) =>
    movie ? selectBookedSeatsForSlot(state, movie.id, selectedDate, selectedShowtime) : EMPTY_SEATS
  );

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const submissionLockRef = useRef(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (user && !customerInfo.fullName && !customerInfo.email) {
      setCustomerInfo((prev) => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || prev.phone,
      }));
    }
  }, [user, customerInfo.fullName, customerInfo.email, setCustomerInfo]);

  const handleInputChange = useCallback(
    (field, value) => {
      updateCustomerInfo(field, value);
      setSubmitError('');
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    },
    [updateCustomerInfo]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submissionLockRef.current || isSubmitting || confirmedBooking) return;

    const validationErrors = validateBookingForm({
      fullName: customerInfo.fullName,
      email: customerInfo.email,
      phone: customerInfo.phone,
      date: selectedDate,
      showtime: selectedShowtime,
      selectedSeats,
      todayStr,
    });

    const seatCheck = validateSeatSelection(selectedSeats, bookedSeats);
    if (!seatCheck.valid && !validationErrors.seats) {
      validationErrors.seats = seatCheck.error;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.fullName) {
        nameInputRef.current?.focus();
      }
      return;
    }

    submissionLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');

    const newBooking = {
      id: `booking_${Date.now()}`,
      reference: generateBookingReference(),
      movieId: movie.id,
      movieTitle: movie.title,
      moviePoster: movie.image,
      genre: movie.genre,
      language: movie.language,
      date: selectedDate,
      showtime: selectedShowtime,
      seats: [...selectedSeats],
      seatCount: selectedSeats.length,
      ticketPrice: pricing.basePrice,
      subtotal: pricing.subtotal,
      convenienceFee: pricing.convenienceFee,
      totalAmount: pricing.totalAmount,
      customer: {
        name: customerInfo.fullName.trim(),
        email: customerInfo.email.trim(),
        phone: normalizeIndianPhone(customerInfo.phone),
      },
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    dispatch(addBooking(newBooking));
    setConfirmedBooking(newBooking);
    setIsSubmitting(false);
    submissionLockRef.current = false;
  };

  const handleDone = () => {
    resetBooking();
    navigate('/my-bookings');
  };

  if (confirmedBooking) {
    return (
      <div className="booking-confirmed-card" role="status" aria-live="polite">
        <div className="confirmed-badge">
          <span className="check-icon">✓</span>
          <h2>Booking Confirmed!</h2>
        </div>

        <p className="confirmation-sub">
          Your seats have been reserved in CineBook. Reservation details are recorded for{' '}
          <strong>{confirmedBooking.customer.email}</strong> (no real payment was charged).
        </p>

        <div className="ticket-summary-box">
          <div className="ticket-header">
            <div>
              <span className="ticket-ref-label">Booking Reference</span>
              <div className="ticket-ref-code">{confirmedBooking.reference}</div>
            </div>
            <span className="status-tag confirmed">Confirmed</span>
          </div>

          <div className="ticket-details-grid">
            <div className="ticket-detail">
              <span className="label">Movie</span>
              <span className="value">{confirmedBooking.movieTitle}</span>
            </div>
            <div className="ticket-detail">
              <span className="label">Date &amp; Time</span>
              <span className="value">
                {confirmedBooking.date} • {confirmedBooking.showtime}
              </span>
            </div>
            <div className="ticket-detail">
              <span className="label">Seats ({confirmedBooking.seatCount})</span>
              <span className="value seats-highlight">{confirmedBooking.seats.join(', ')}</span>
            </div>
            <div className="ticket-detail">
              <span className="label">Name</span>
              <span className="value">{confirmedBooking.customer.name}</span>
            </div>
            <div className="ticket-detail">
              <span className="label">Phone</span>
              <span className="value">{confirmedBooking.customer.phone}</span>
            </div>
            <div className="ticket-detail">
              <span className="label">Estimated Total</span>
              <span className="value price-highlight">₹{confirmedBooking.totalAmount}</span>
            </div>
          </div>
        </div>

        <div className="confirmed-actions">
          <button type="button" className="btn-primary" onClick={handleDone}>
            Go to My Bookings
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              resetBooking();
              navigate('/movies');
            }}
          >
            Book Another Movie
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      <div className="form-section">
        <h3 className="section-title">1. Show Date &amp; Time</h3>

        <div className="form-row">
          <div className="form-group flex-1">
            <label htmlFor="booking-date" className="form-label">
              Select Date *
            </label>
            <input
              id="booking-date"
              type="date"
              className={`form-input ${errors.date ? 'has-error' : ''}`}
              min={todayStr}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setErrors((prev) => ({ ...prev, date: undefined }));
              }}
            />
            {errors.date && (
              <span className="error-message" role="alert">
                {errors.date}
              </span>
            )}
          </div>

          <div className="form-group flex-2">
            <span className="form-label">Select Showtime *</span>
            <div className="showtimes-chips" role="group" aria-label="Showtime options">
              {movie.showtimes && movie.showtimes.length > 0 ? (
                movie.showtimes.map((time) => (
                  <button
                    key={time}
                    type="button"
                    aria-pressed={selectedShowtime === time}
                    className={`time-chip ${selectedShowtime === time ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedShowtime(time);
                      setErrors((prev) => ({ ...prev, showtime: undefined }));
                    }}
                  >
                    {time}
                  </button>
                ))
              ) : (
                <span className="no-shows">No showtimes available</span>
              )}
            </div>
            {errors.showtime && (
              <span className="error-message" role="alert">
                {errors.showtime}
              </span>
            )}
          </div>
        </div>
      </div>

      {(errors.seats || submitError) && (
        <div className="alert-box error" role="alert">
          ⚠️ {errors.seats || submitError}
        </div>
      )}

      <div className="form-section">
        <h3 className="section-title">2. Customer Details</h3>

        <div className="form-group">
          <label htmlFor="customer-name" className="form-label">
            Full Name *
          </label>
          <input
            ref={nameInputRef}
            id="customer-name"
            type="text"
            className={`form-input ${errors.fullName ? 'has-error' : ''}`}
            placeholder="e.g. Aarav Sharma"
            value={customerInfo.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && (
            <span className="error-message" role="alert">
              {errors.fullName}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label htmlFor="customer-email" className="form-label">
              Email Address *
            </label>
            <input
              id="customer-email"
              type="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g. aarav@example.com"
              value={customerInfo.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && (
              <span className="error-message" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-group flex-1">
            <label htmlFor="customer-phone" className="form-label">
              Indian Mobile Number (10 digits) *
            </label>
            <input
              id="customer-phone"
              type="tel"
              className={`form-input ${errors.phone ? 'has-error' : ''}`}
              placeholder="e.g. 9876543210"
              maxLength={13}
              value={customerInfo.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && (
              <span className="error-message" role="alert">
                {errors.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="order-summary-box">
        <h3 className="summary-heading">Order Summary</h3>

        <div className="summary-row">
          <span>Movie</span>
          <strong>{movie.title}</strong>
        </div>

        <div className="summary-row">
          <span>Showtime</span>
          <span>
            {selectedDate} at {selectedShowtime || 'Not selected'}
          </span>
        </div>

        <div className="summary-row">
          <span>Selected Seats ({selectedSeats.length})</span>
          <span>{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</span>
        </div>

        <div className="summary-divider"></div>

        <div className="summary-row">
          <span>Tickets Subtotal</span>
          <span>₹{pricing.subtotal}</span>
        </div>

        <div className="summary-row">
          <span>Convenience Fee</span>
          <span>₹{pricing.convenienceFee}</span>
        </div>

        <div className="summary-row grand-total">
          <span>Total Amount</span>
          <span className="total-price">₹{pricing.totalAmount}</span>
        </div>
      </div>

      <button
        type="submit"
        className="submit-booking-btn"
        disabled={isSubmitting || selectedSeats.length === 0}
      >
        {isSubmitting ? 'Confirming Reservation...' : `Confirm Booking • ₹${pricing.totalAmount}`}
      </button>

      {selectedSeats.length === 0 && (
        <p className="hint-text">Select at least one seat above to enable booking confirmation.</p>
      )}
    </form>
  );
}

export default BookingForm;
