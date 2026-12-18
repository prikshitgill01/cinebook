import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';
import { MovieSkeletonGrid, ErrorState } from '../components/common/StateFeedback';
import { useMovies } from '../hooks/useMovies';
import { useDebounce } from '../hooks/useDebounce';
import './Home.css';

function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const searchInputRef = useRef(null);

  const debouncedQuery = useDebounce(searchTerm, 400);
  const isSearching = searchTerm.trim().length > 0;
  const isDebouncedSearching = debouncedQuery.trim().length > 0;

  // Live TMDB API hooks
  const nowPlaying = useMovies({
    category: 'now_playing',
    enabled: !isDebouncedSearching,
  });

  const topRated = useMovies({
    category: 'top_rated',
    enabled: !isDebouncedSearching,
  });

  const searchResults = useMovies({
    query: debouncedQuery,
    enabled: isDebouncedSearching,
  });

  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
    searchInputRef.current?.focus();
  }, []);

  const featuredMovies = nowPlaying.movies.slice(0, 4);
  const highestRatedMovies = topRated.movies.slice(0, 4);

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">🎟️ Powered by Live TMDB Cinema Data</div>
          <h1 className="hero-title">
            Your Next Cinema Experience <span>Starts Here</span>
          </h1>
          <p className="hero-subtitle">
            Browse real-time blockbusters from TMDB, pick your preferred showtime, reserve VIP or
            standard seats, and manage your e-tickets effortlessly.
          </p>

          <div className="search-container">
            <input
              ref={searchInputRef}
              type="search"
              className="search-input"
              placeholder="Search live TMDB movies (e.g. Inception, Avengers, Dune)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search movies"
            />
            {isSearching && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
            <Link to="/movies" className="browse-all-btn">
              Explore All Movies
            </Link>
          </div>
        </div>
      </section>

      <div className="home-container">
        {/* Live TMDB Search Results */}
        {isSearching && (
          <section className="movies-section" aria-label="Search Results">
            <div className="section-header">
              <div>
                <h2>
                  🔍 Search Results{' '}
                  {!searchResults.loading && !searchResults.error
                    ? `(${searchResults.movies.length} shown)`
                    : ''}
                </h2>
                <p className="section-subtitle">
                  Live results from TMDB for &ldquo;{searchTerm.trim()}&rdquo;
                </p>
              </div>
              <button type="button" className="reset-btn" onClick={handleClearSearch}>
                Clear Search
              </button>
            </div>

            {searchResults.loading || searchTerm.trim() !== debouncedQuery.trim() ? (
              <MovieSkeletonGrid count={4} />
            ) : searchResults.error ? (
              <ErrorState
                message={searchResults.error}
                isConfigError={searchResults.isConfigError}
                onRetry={searchResults.retry}
              />
            ) : (
              <MovieGrid
                movies={searchResults.movies.slice(0, 8)}
                emptyMessage={`No movies found on TMDB matching "${debouncedQuery}". Try another title.`}
              />
            )}
          </section>
        )}

        {/* Now Playing Section */}
        {!isSearching && (
          <section className="movies-section" aria-label="Now Playing Movies">
            <div className="section-header">
              <div>
                <h2>🔥 Now Playing in Theaters</h2>
                <p className="section-subtitle">Current theatrical releases fetched live from TMDB</p>
              </div>
              <Link to="/movies" className="view-more-link">
                View All &rarr;
              </Link>
            </div>

            {nowPlaying.loading ? (
              <MovieSkeletonGrid count={4} />
            ) : nowPlaying.error ? (
              <ErrorState
                message={nowPlaying.error}
                isConfigError={nowPlaying.isConfigError}
                onRetry={nowPlaying.retry}
              />
            ) : (
              <MovieGrid
                movies={featuredMovies}
                emptyMessage="No now-playing movies returned by TMDB right now."
              />
            )}
          </section>
        )}

        {/* Top Rated Section */}
        {!isSearching && (
          <section className="movies-section" aria-label="Top Rated Movies">
            <div className="section-header">
              <div>
                <h2>⭐ Top Rated Cinema</h2>
                <p className="section-subtitle">Critically acclaimed films from TMDB</p>
              </div>
              <Link to="/movies" className="view-more-link">
                View All &rarr;
              </Link>
            </div>

            {topRated.loading ? (
              <MovieSkeletonGrid count={4} />
            ) : topRated.error ? (
              <ErrorState
                message={topRated.error}
                isConfigError={topRated.isConfigError}
                onRetry={topRated.retry}
              />
            ) : (
              <MovieGrid
                movies={highestRatedMovies}
                emptyMessage="No top-rated movies returned by TMDB right now."
              />
            )}
          </section>
        )}

        <section className="features-section">
          <div className="features-header">
            <h2>Why Book With CineBook?</h2>
            <p>Designed for fast, reliable, and premium movie ticket reservations.</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon" aria-hidden="true">💺</span>
              <h3>Interactive Cinema Seating</h3>
              <p>Pick standard or VIP reclining seats in real-time with visual occupancy maps.</p>
            </div>

            <div className="feature-card">
              <span className="feature-icon" aria-hidden="true">⚡</span>
              <h3>Instant E-Tickets</h3>
              <p>Receive an instant booking reference and access your ticket history anytime.</p>
            </div>

            <div className="feature-card">
              <span className="feature-icon" aria-hidden="true">🔄</span>
              <h3>Easy Cancellation</h3>
              <p>Plans changed? Cancel confirmed tickets with one click and release seats immediately.</p>
            </div>

            <div className="feature-card">
              <span className="feature-icon" aria-hidden="true">❤️</span>
              <h3>Save Favourites</h3>
              <p>Bookmark movies you love to your personal watchlist with persistent storage.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Home;
