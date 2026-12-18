import { useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavourite, selectIsFavourite } from '../store/favouritesSlice';
import { useMovieDetails } from '../hooks/useMovieDetails';
import MovieGrid from '../components/MovieGrid';
import { PageLoader, ErrorState } from '../components/common/StateFeedback';
import './MovieDetails.css';

function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [imgError, setImgError] = useState(false);

  const { movie, loading, error, isNotFound, isConfigError, retry } = useMovieDetails(id);

  const isFavourite = useSelector((state) => (movie ? selectIsFavourite(state, movie.id) : false));

  const handleToggleFavourite = useCallback(() => {
    if (movie) {
      dispatch(toggleFavourite(movie));
    }
  }, [dispatch, movie]);

  if (loading) {
    return <PageLoader label="Loading movie details from TMDB..." />;
  }

  if (isNotFound) {
    return (
      <div className="movie-not-found">
        <span className="not-found-icon" aria-hidden="true">
          🎬
        </span>
        <h2>Movie Not Found</h2>
        <p>The movie with identifier #{id} could not be found on TMDB.</p>
        <Link to="/movies" className="back-catalog-btn">
          Back to Movies Catalog
        </Link>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="movie-details-error-wrap">
        <ErrorState
          title="Could Not Load Movie Details"
          message={error || 'Unable to fetch movie information from TMDB.'}
          isConfigError={isConfigError}
          onRetry={retry}
        />
      </div>
    );
  }

  const heroBackdrop = movie.backdrop || movie.image;
  const heroStyle = heroBackdrop
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(10, 10, 15, 0.5) 0%, rgba(10, 10, 15, 0.96) 90%), url(${heroBackdrop})`,
      }
    : {
        background: 'linear-gradient(135deg, #17172b 0%, #0a0a0f 90%)',
      };

  const showPosterPlaceholder = imgError || !movie.image;

  return (
    <div className="movie-details-page">
      <div className="details-hero" style={heroStyle}>
        <div className="hero-inner-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-separator">/</span>
            <Link to="/movies">Movies</Link>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{movie.title}</span>
          </nav>

          <div className="details-header-grid">
            <div className="details-poster-wrap">
              {showPosterPlaceholder ? (
                <div className="details-poster placeholder">
                  <span className="emoji" aria-hidden="true">
                    🎬
                  </span>
                  <span>{movie.title}</span>
                </div>
              ) : (
                <img
                  src={movie.image}
                  alt={`${movie.title} poster`}
                  className="details-poster"
                  onError={() => setImgError(true)}
                />
              )}
            </div>

            <div className="details-info-column">
              <div className="badges-row">
                {(movie.genres?.length ? movie.genres.slice(0, 3) : [movie.genre]).map((g) => (
                  <span key={g} className="genre-pill">
                    {g}
                  </span>
                ))}
                {movie.ageRating && <span className="age-pill">{movie.ageRating}</span>}
                <span className="lang-pill">🗣️ {movie.language}</span>
              </div>

              <h1 className="movie-title">{movie.title}</h1>
              {movie.tagline && <p className="movie-tagline">&ldquo;{movie.tagline}&rdquo;</p>}

              <div className="meta-stats-row">
                <span className="meta-stat rating">⭐ {movie.rating} / 10</span>
                {movie.duration && <span className="meta-stat">⏱️ {movie.duration}</span>}
                {movie.releaseYear && <span className="meta-stat">📅 {movie.releaseYear}</span>}
                <span className="meta-stat price-badge">🎟️ From ₹{movie.price || 250}</span>
              </div>

              <div className="cta-actions-row">
                <button
                  type="button"
                  className="book-tickets-btn"
                  onClick={() => navigate(`/booking/${movie.id}`)}
                >
                  🎟️ Book Tickets Now
                </button>

                <button
                  type="button"
                  className={`fav-toggle-btn ${isFavourite ? 'active' : ''}`}
                  onClick={handleToggleFavourite}
                  aria-pressed={isFavourite}
                >
                  {isFavourite ? '❤️ In Favourites' : '🤍 Add to Favourites'}
                </button>
              </div>

              <div className="synopsis-box">
                <h3>Synopsis</h3>
                <p>{movie.description}</p>
              </div>

              <div className="credits-section">
                {movie.director && (
                  <div className="credit-row">
                    <span className="credit-label">Director:</span>
                    <span className="credit-value">{movie.director}</span>
                  </div>
                )}

                {movie.cast && movie.cast.length > 0 && (
                  <div className="credit-row">
                    <span className="credit-label">Starring:</span>
                    <div className="cast-chips">
                      {movie.cast.map((actor) => (
                        <span key={actor} className="cast-chip">
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {movie.showtimes && (
                  <div className="credit-row">
                    <span className="credit-label">Daily Shows:</span>
                    <div className="showtime-pills">
                      {movie.showtimes.map((time) => (
                        <span key={time} className="showtime-pill">
                          {time}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {movie.similar && movie.similar.length > 0 && (
        <section className="related-movies-container" aria-label="Recommended Movies">
          <div className="related-header">
            <h2>Recommended Similar Movies</h2>
            <p>More titles you may enjoy based on {movie.title}</p>
          </div>
          <MovieGrid movies={movie.similar} />
        </section>
      )}
    </div>
  );
}

export default MovieDetails;
