import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavourite, selectIsFavourite } from '../store/favouritesSlice';
import './MovieCard.css';

function MovieCard({ movie }) {
  const [imgError, setImgError] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isFavourite = useSelector((state) => selectIsFavourite(state, movie.id));

  const handleToggleFavourite = useCallback(
    (e) => {
      e.stopPropagation();
      e.preventDefault();
      dispatch(toggleFavourite(movie));
    },
    [dispatch, movie]
  );

  const handleBookNow = useCallback(
    (e) => {
      e.stopPropagation();
      navigate(`/booking/${movie.id}`);
    },
    [navigate, movie.id]
  );

  const showPlaceholder = imgError || !movie.image;

  return (
    <article className="movie-card">
      <div className="card-image-wrap">
        <Link
          to={`/movies/${movie.id}`}
          className="card-link"
          aria-label={`View details for ${movie.title}`}
        >
          {showPlaceholder ? (
            <div className="card-image placeholder">
              <span className="placeholder-emoji" role="img" aria-label="movie">
                🎬
              </span>
              <span className="placeholder-title">{movie.title}</span>
            </div>
          ) : (
            <img
              src={movie.image}
              alt={`${movie.title} poster`}
              className="card-poster"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          )}
        </Link>

        <button
          type="button"
          className={`favourite-btn ${isFavourite ? 'is-favourite' : ''}`}
          onClick={handleToggleFavourite}
          aria-pressed={isFavourite}
          aria-label={
            isFavourite
              ? `Remove ${movie.title} from favourites`
              : `Add ${movie.title} to favourites`
          }
          title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
        >
          {isFavourite ? '❤️' : '🤍'}
        </button>

        {movie.releaseYear && <span className="year-badge">{movie.releaseYear}</span>}
      </div>

      <div className="card-info">
        <Link to={`/movies/${movie.id}`} className="card-title-link">
          <h3 className="card-title">{movie.title}</h3>
        </Link>

        <div className="card-details">
          <span className="card-genre">{movie.genre || 'Cinema'}</span>
          <span className="card-rating">
            ⭐ {typeof movie.rating === 'number' ? movie.rating.toFixed(1) : movie.rating || 'N/A'}
          </span>
        </div>

        <div className="card-subdetails">
          <span className="card-language">🗣️ {movie.language || 'English'}</span>
          {movie.duration ? (
            <span className="card-duration">⏱️ {movie.duration}</span>
          ) : (
            <span className="card-duration">🎟️ ₹{movie.price ?? 250}</span>
          )}
        </div>

        <div className="card-actions">
          <Link to={`/movies/${movie.id}`} className="details-btn">
            Details
          </Link>
          <button type="button" className="book-btn" onClick={handleBookNow}>
            Book Now
          </button>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
