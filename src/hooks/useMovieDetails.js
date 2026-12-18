import { useState, useEffect, useCallback, useRef } from 'react';
import { getMovieDetails, normalizeMovie, clearTmdbCache } from '../services/tmdbApi';

/**
 * Custom hook to fetch full details, cast/crew, and recommendations for a TMDB movie ID.
 */
export function useMovieDetails(movieId) {
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = `${movieId ?? ''}::${reloadToken}`;

  const [state, setState] = useState({
    completedKey: '',
    movie: null,
    error: null,
    isNotFound: false,
    isConfigError: false,
  });

  const skipCacheNextRef = useRef(false);

  useEffect(() => {
    if (!movieId) return;

    const controller = new AbortController();
    const skipCache = skipCacheNextRef.current;
    skipCacheNextRef.current = false;

    getMovieDetails(movieId, { signal: controller.signal, skipCache })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          completedKey: requestKey,
          movie: normalizeMovie(data),
          error: null,
          isNotFound: false,
          isConfigError: false,
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        setState({
          completedKey: requestKey,
          movie: null,
          error: err.message || 'Unable to load movie details.',
          isNotFound: err.status === 404,
          isConfigError: err.code === 'MISSING_API_KEY' || err.name === 'TmdbConfigError',
        });
      });

    return () => {
      controller.abort();
    };
  }, [movieId, reloadToken, requestKey]);

  const retry = useCallback(() => {
    clearTmdbCache();
    skipCacheNextRef.current = true;
    setReloadToken((prev) => prev + 1);
  }, []);

  if (!movieId) {
    return {
      movie: null,
      loading: false,
      error: null,
      isNotFound: false,
      isConfigError: false,
      retry,
    };
  }

  const loading = state.completedKey !== requestKey;

  return {
    movie: loading ? null : state.movie,
    loading,
    error: loading ? null : state.error,
    isNotFound: loading ? false : state.isNotFound,
    isConfigError: loading ? false : state.isConfigError,
    retry,
  };
}

export default useMovieDetails;
