import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getPopularMovies,
  getNowPlayingMovies,
  getTopRatedMovies,
  searchMovies,
  normalizeMovie,
  clearTmdbCache,
} from '../services/tmdbApi';

const CATEGORY_FETCHERS = {
  popular: getPopularMovies,
  now_playing: getNowPlayingMovies,
  top_rated: getTopRatedMovies,
};

/**
 * Custom hook to fetch paginated TMDB movie lists or search results.
 * Supports AbortController cancellation, Load More pagination, and Retry on errors.
 */
export function useMovies({ category = 'popular', query = '', enabled = true } = {}) {
  const trimmedQuery = query.trim();
  const filterKey = `${category}::${trimmedQuery}`;

  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;

  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = `${filterKey}::${page}::${reloadToken}`;

  const [resultState, setResultState] = useState({
    filterKey,
    completedKey: '',
    movies: [],
    totalPages: 1,
    totalResults: 0,
    error: null,
    isConfigError: false,
  });

  const skipCacheNextRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const isFirstPage = page === 1;
    const options = {
      signal: controller.signal,
      skipCache: skipCacheNextRef.current,
    };
    skipCacheNextRef.current = false;

    const requestPromise = trimmedQuery
      ? searchMovies(trimmedQuery, page, options)
      : (CATEGORY_FETCHERS[category] || getPopularMovies)(page, options);

    requestPromise
      .then((data) => {
        if (controller.signal.aborted) return;

        const normalizedResults = Array.isArray(data?.results)
          ? data.results.map(normalizeMovie).filter(Boolean)
          : [];

        setResultState((prev) => {
          const baseMovies =
            isFirstPage || prev.filterKey !== filterKey ? [] : prev.movies;
          const existingIds = new Set(baseMovies.map((m) => m.id));
          const uniqueNext = normalizedResults.filter((m) => !existingIds.has(m.id));

          return {
            filterKey,
            completedKey: requestKey,
            movies: [...baseMovies, ...uniqueNext],
            totalPages: data?.total_pages ?? 1,
            totalResults: data?.total_results ?? normalizedResults.length,
            error: null,
            isConfigError: false,
          };
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError' || controller.signal.aborted) return;

        setResultState((prev) => ({
          filterKey,
          completedKey: requestKey,
          movies: isFirstPage || prev.filterKey !== filterKey ? [] : prev.movies,
          totalPages: prev.totalPages,
          totalResults: prev.totalResults,
          error: err.message || 'Failed to load movies from TMDB.',
          isConfigError: err.code === 'MISSING_API_KEY' || err.name === 'TmdbConfigError',
        }));
      });

    return () => {
      controller.abort();
    };
  }, [category, trimmedQuery, page, enabled, reloadToken, filterKey, requestKey]);

  const isPending = enabled && resultState.completedKey !== requestKey;
  const loading = isPending && page === 1;
  const loadingMore = isPending && page > 1;
  const activeMovies = resultState.filterKey === filterKey ? resultState.movies : [];

  const loadMore = useCallback(() => {
    if (!isPending && page < resultState.totalPages) {
      setPageState({ key: filterKey, page: page + 1 });
    }
  }, [isPending, page, resultState.totalPages, filterKey]);

  const retry = useCallback(() => {
    clearTmdbCache();
    skipCacheNextRef.current = true;
    setReloadToken((prev) => prev + 1);
  }, []);

  return {
    movies: activeMovies,
    page,
    totalPages: resultState.totalPages,
    totalResults: resultState.totalResults,
    hasMore: page < resultState.totalPages,
    loading,
    loadingMore,
    error: resultState.filterKey === filterKey ? resultState.error : null,
    isConfigError: resultState.filterKey === filterKey ? resultState.isConfigError : false,
    isEmpty: !loading && !resultState.error && activeMovies.length === 0,
    loadMore,
    retry,
  };
}

export default useMovies;
