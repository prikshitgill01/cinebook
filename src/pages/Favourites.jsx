import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectFavouriteIds,
  selectFavouriteEntities,
  cacheFavouriteMovie,
  clearFavourites,
} from '../store/favouritesSlice';
import { getMovieDetails, normalizeMovie } from '../services/tmdbApi';
import MovieGrid from '../components/MovieGrid';
import { MovieSkeletonGrid } from '../components/common/StateFeedback';
import './Favourites.css';

function Favourites() {
  const dispatch = useDispatch();
  const favouriteIds = useSelector(selectFavouriteIds);
  const favouriteEntities = useSelector(selectFavouriteEntities);
  const [hydratedKey, setHydratedKey] = useState('');

  const missingIds = favouriteIds.filter((id) => !favouriteEntities[id]);
  const missingKey = missingIds.join(',');

  // Hydrate any favourite IDs that do not yet have cached movie metadata
  useEffect(() => {
    if (missingIds.length === 0) return;

    const controller = new AbortController();

    Promise.allSettled(
      missingIds.map(async (id) => {
        const raw = await getMovieDetails(id, { signal: controller.signal });
        return normalizeMovie(raw);
      })
    ).then((results) => {
      if (controller.signal.aborted) return;
      results.forEach((res) => {
        if (res.status === 'fulfilled' && res.value) {
          dispatch(cacheFavouriteMovie(res.value));
        }
      });
      setHydratedKey(missingKey);
    });

    return () => controller.abort();
  }, [missingIds, missingKey, dispatch]);

  const favouriteMovies = favouriteIds.map((id) => favouriteEntities[id]).filter(Boolean);
  const loadingMissing = missingIds.length > 0 && hydratedKey !== missingKey;

  return (
    <div className="favourites-page">
      <div className="favourites-container">
        <div className="favourites-header">
          <div>
            <h1>❤️ My Favourites Watchlist</h1>
            <p>Your handpicked collection of blockbusters. Ready for instant booking.</p>
          </div>

          {favouriteIds.length > 0 && (
            <button
              type="button"
              className="clear-all-favs-btn"
              onClick={() => dispatch(clearFavourites())}
            >
              Clear All Favourites
            </button>
          )}
        </div>

        {loadingMissing && favouriteMovies.length === 0 ? (
          <MovieSkeletonGrid count={4} />
        ) : favouriteMovies.length === 0 ? (
          <div className="empty-favourites-card">
            <span className="empty-heart-icon" aria-hidden="true">
              🤍
            </span>
            <h2>Your Watchlist is Empty</h2>
            <p>
              You haven&apos;t bookmarked any movies yet. Click the heart icon on any movie poster
              to save it to your favourites.
            </p>
            <Link to="/movies" className="browse-btn">
              Explore Cinema Catalog
            </Link>
          </div>
        ) : (
          <MovieGrid movies={favouriteMovies} />
        )}
      </div>
    </div>
  );
}

export default Favourites;
