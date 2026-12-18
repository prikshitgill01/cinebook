import { useState, useMemo, useRef, useCallback } from 'react';
import MovieGrid from '../components/MovieGrid';
import { MovieSkeletonGrid, ErrorState } from '../components/common/StateFeedback';
import { useMovies } from '../hooks/useMovies';
import { useDebounce } from '../hooks/useDebounce';
import { filterMovies, sortMovies } from '../utils/movieHelpers';
import './Movies.css';

const CATEGORIES = [
  { id: 'popular', label: '🔥 Popular' },
  { id: 'now_playing', label: '🎬 Now Playing' },
  { id: 'top_rated', label: '⭐ Top Rated' },
];

function Movies() {
  const [category, setCategory] = useState('popular');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');
  const searchInputRef = useRef(null);

  const debouncedQuery = useDebounce(searchTerm, 400);

  const {
    movies,
    totalResults,
    hasMore,
    loading,
    loadingMore,
    error,
    isConfigError,
    loadMore,
    retry,
  } = useMovies({
    category,
    query: debouncedQuery,
    enabled: true,
  });

  // Derive distinct genre pills from loaded TMDB movies
  const availableGenres = useMemo(() => {
    const genreSet = new Set(['All']);
    movies.forEach((movie) => {
      if (Array.isArray(movie.genres)) {
        movie.genres.forEach((g) => genreSet.add(g));
      } else if (movie.genre) {
        genreSet.add(movie.genre);
      }
    });
    return Array.from(genreSet).slice(0, 10);
  }, [movies]);

  // Optimized filtering and sorting using useMemo
  const processedMovies = useMemo(() => {
    const filtered = filterMovies(movies, {
      searchTerm: '', // Search is executed against TMDB API via debouncedQuery
      genre: selectedGenre,
    });
    return sortMovies(filtered, sortBy);
  }, [movies, selectedGenre, sortBy]);

  const handleCategoryChange = useCallback((nextCategory) => {
    setCategory(nextCategory);
    setSelectedGenre('All');
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedGenre('All');
    setSortBy('rating-desc');
    searchInputRef.current?.focus();
  }, []);

  const isWaitingForDebounce = searchTerm.trim() !== debouncedQuery.trim();

  return (
    <div className="movies-page">
      <div className="movies-container">
        <div className="page-header">
          <div className="header-text">
            <h1>🎬 Cinema Catalog</h1>
            <p>
              Browse live TMDB releases, search across thousands of titles, and reserve cinema
              seats.
            </p>
          </div>
          <div className="results-count-badge">
            {processedMovies.length} {processedMovies.length === 1 ? 'Movie' : 'Movies'} Shown
            {totalResults > processedMovies.length ? ` (${totalResults.toLocaleString()} on TMDB)` : ''}
          </div>
        </div>

        {/* Category Tabs */}
        {!debouncedQuery.trim() && (
          <div className="category-tabs" role="tablist" aria-label="Movie categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`category-tab-btn ${category === cat.id ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="filters-toolbar">
          <div className="filter-search">
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search TMDB movies by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="catalog-search-input"
              aria-label="Search TMDB movies by title"
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-icon-btn"
                onClick={() => {
                  setSearchTerm('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search keyword"
              >
                ✕
              </button>
            )}
          </div>

          <div className="genre-chips-container" role="group" aria-label="Genre filters">
            {availableGenres.map((genre) => (
              <button
                key={genre}
                type="button"
                aria-pressed={selectedGenre === genre}
                className={`genre-chip ${selectedGenre === genre ? 'active' : ''}`}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="sort-container">
            <label htmlFor="sort-select" className="sort-label">
              Sort By:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-dropdown"
            >
              <option value="rating-desc">Rating: High to Low ⭐</option>
              <option value="rating-asc">Rating: Low to High</option>
              <option value="title-asc">Title: A &rarr; Z</option>
              <option value="title-desc">Title: Z &rarr; A</option>
              <option value="release-desc">Release Year: Newest</option>
            </select>
          </div>
        </div>

        {/* Loading, Error, Success, or Empty States */}
        {loading || isWaitingForDebounce ? (
          <MovieSkeletonGrid count={8} />
        ) : error ? (
          <ErrorState
            message={error}
            isConfigError={isConfigError}
            onRetry={retry}
          />
        ) : (
          <>
            <MovieGrid
              movies={processedMovies}
              emptyMessage={
                <div className="empty-filter-wrapper">
                  <p>
                    {debouncedQuery.trim()
                      ? `No movies found on TMDB for "${debouncedQuery.trim()}".`
                      : 'No movies matched your selected genre filter.'}
                  </p>
                  <button type="button" className="reset-filters-btn" onClick={handleResetFilters}>
                    Reset All Filters
                  </button>
                </div>
              }
            />

            {hasMore && processedMovies.length > 0 && (
              <div className="load-more-container">
                <button
                  type="button"
                  className="load-more-btn"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? 'Loading more movies...' : 'Load More Movies'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Movies;
