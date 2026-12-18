import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useBooking } from '../hooks/useBooking';
import { useMovieDetails } from '../hooks/useMovieDetails';
import { selectBookedSeatsForSlot } from '../store/bookingSlice';
import SeatSelector from '../components/SeatSelector';
import BookingForm from '../components/BookingForm';
import { PageLoader, ErrorState } from '../components/common/StateFeedback';
import './Booking.css';

const EMPTY_SEATS = [];

function Booking() {
  const { id } = useParams();
  const [thumbError, setThumbError] = useState(false);

  const { movie, loading, error, isNotFound, isConfigError, retry } = useMovieDetails(id);

  const { selectedMovie, startBooking, selectedDate, selectedShowtime } = useBooking();

  useEffect(() => {
    if (movie && (!selectedMovie || Number(selectedMovie.id) !== Number(movie.id))) {
      startBooking(movie);
    }
  }, [movie, selectedMovie, startBooking]);

  const bookedSeats = useSelector((state) =>
    movie ? selectBookedSeatsForSlot(state, movie.id, selectedDate, selectedShowtime) : EMPTY_SEATS
  );

  if (loading) {
    return <PageLoader label="Loading showtimes and cinema seating..." />;
  }

  if (isNotFound) {
    return (
      <div className="booking-error-container">
        <h2>Movie Not Found</h2>
        <p>Please select a valid movie from our catalog to book tickets.</p>
        <Link to="/movies" className="btn-return">
          Browse Movies
        </Link>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="booking-page">
        <ErrorState
          title="Unable to Start Booking"
          message={error || 'Could not load movie information from TMDB.'}
          isConfigError={isConfigError}
          onRetry={retry}
        />
      </div>
    );
  }

  const vipPrice = Math.round((movie.price || 250) * 1.35);

  return (
    <div className="booking-page">
      <div className="booking-container">
        <nav className="booking-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="sep">/</span>
          <Link to="/movies">Movies</Link>
          <span className="sep">/</span>
          <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
          <span className="sep">/</span>
          <span className="current">Seat &amp; Ticket Booking</span>
        </nav>

        <div className="booking-movie-banner">
          {movie.image && !thumbError ? (
            <img
              src={movie.image}
              alt={`${movie.title} poster`}
              className="banner-thumb"
              onError={() => setThumbError(true)}
            />
          ) : (
            <div className="banner-thumb placeholder-thumb" aria-hidden="true">
              🎬
            </div>
          )}
          <div className="banner-info">
            <span className="banner-badge">
              {movie.genre} • {movie.language}
            </span>
            <h1 className="banner-title">{movie.title}</h1>
            <div className="banner-meta">
              <span>⭐ {movie.rating}</span>
              {movie.duration && <span>⏱️ {movie.duration}</span>}
              <span>
                🎟️ Standard: ₹{movie.price || 250} • VIP: ₹{vipPrice}
              </span>
            </div>
          </div>
        </div>

        <div className="booking-grid">
          <div className="grid-left">
            <div className="column-card">
              <div className="card-header">
                <h2>💺 Cinema Seating Map</h2>
                <span className="slot-badge">
                  {selectedDate} • {selectedShowtime || 'Choose Showtime'}
                </span>
              </div>
              <SeatSelector bookedSeats={bookedSeats} />
            </div>
          </div>

          <div className="grid-right">
            <BookingForm movie={movie} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Booking;
