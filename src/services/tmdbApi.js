import { formatRuntime } from '../utils/movieHelpers';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Standard TMDB movie genre ID -> name mapping for list/search endpoints
export const TMDB_GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

const DEFAULT_SHOWTIMES = ['10:30 AM', '02:15 PM', '06:00 PM', '09:45 PM'];

// Short-lived in-memory response cache to prevent unnecessary duplicate requests
const responseCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

export class TmdbConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TmdbConfigError';
    this.code = 'MISSING_API_KEY';
  }
}

export const getTmdbApiKey = () => import.meta.env.VITE_TMDB_API_KEY?.trim() ?? '';

export const hasTmdbApiKey = () => Boolean(getTmdbApiKey());

export const clearTmdbCache = () => {
  responseCache.clear();
};

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

const formatLanguageName = (langCode) => {
  if (!langCode) return 'English';
  try {
    if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'language' });
      return displayNames.of(langCode) || langCode.toUpperCase();
    }
  } catch {
    // Fallback below if Intl.DisplayNames is unavailable or code is unrecognized
  }
  const commonMap = {
    en: 'English',
    hi: 'Hindi',
    te: 'Telugu',
    ta: 'Tamil',
    ml: 'Malayalam',
    kn: 'Kannada',
    ja: 'Japanese',
    ko: 'Korean',
    fr: 'French',
    es: 'Spanish',
  };
  return commonMap[langCode] || langCode.toUpperCase();
};

const computeDeterministicPrice = (movieId, rating = 7) => {
  const baseOptions = [220, 240, 250, 260, 280, 300];
  const idIndex = Math.abs(Number(movieId) || 0) % baseOptions.length;
  const ratingBonus = rating >= 8 ? 20 : 0;
  return baseOptions[idIndex] + ratingBonus;
};

/**
 * Normalizes a raw TMDB movie payload into CineBook's unified movie shape.
 * Handles both TMDB list items (`genre_ids`) and detail items (`genres`, `credits`, `runtime`).
 */
export const normalizeMovie = (rawMovie) => {
  if (!rawMovie) return null;

  // Support already-normalized objects gracefully
  if (rawMovie._normalized) return rawMovie;

  const genres = Array.isArray(rawMovie.genres) && rawMovie.genres.length > 0
    ? rawMovie.genres.map((g) => (typeof g === 'string' ? g : g.name)).filter(Boolean)
    : Array.isArray(rawMovie.genre_ids)
      ? rawMovie.genre_ids.map((id) => TMDB_GENRE_MAP[id]).filter(Boolean)
      : rawMovie.genre
        ? [rawMovie.genre]
        : [];

  const ratingValue =
    typeof rawMovie.vote_average === 'number'
      ? Number(rawMovie.vote_average.toFixed(1))
      : Number(rawMovie.rating ?? 0);

  const releaseDate = rawMovie.release_date || '';
  const releaseYear = releaseDate
    ? Number(releaseDate.slice(0, 4))
    : rawMovie.releaseYear ?? null;

  const crew = rawMovie.credits?.crew ?? [];
  const castList = rawMovie.credits?.cast ?? [];
  const directorObj = crew.find((member) => member.job === 'Director');
  const director = directorObj?.name || rawMovie.director || '';

  const cast = castList.length > 0
    ? castList.slice(0, 6).map((person) => person.name).filter(Boolean)
    : Array.isArray(rawMovie.cast)
      ? rawMovie.cast
      : [];

  const similarRaw = rawMovie.recommendations?.results?.length
    ? rawMovie.recommendations.results
    : rawMovie.similar?.results ?? [];

  return {
    id: Number(rawMovie.id),
    title: rawMovie.title || rawMovie.original_title || 'Untitled Movie',
    image: getImageUrl(rawMovie.poster_path, 'w500') || rawMovie.image || null,
    backdrop: getImageUrl(rawMovie.backdrop_path, 'w1280') || rawMovie.backdrop || null,
    genre: genres[0] || 'Cinema',
    genres: genres.length > 0 ? genres : ['Cinema'],
    rating: ratingValue,
    voteCount: rawMovie.vote_count ?? 0,
    language: rawMovie.original_language
      ? formatLanguageName(rawMovie.original_language)
      : rawMovie.language || 'English',
    runtime: rawMovie.runtime ?? null,
    duration: formatRuntime(rawMovie.runtime) || rawMovie.duration || '',
    releaseDate,
    releaseYear,
    director,
    cast,
    tagline: rawMovie.tagline || '',
    ageRating: rawMovie.adult ? 'A' : rawMovie.ageRating || 'UA',
    price: rawMovie.price || computeDeterministicPrice(rawMovie.id, ratingValue),
    description:
      rawMovie.overview ||
      rawMovie.description ||
      'No synopsis is currently available for this title.',
    showtimes: Array.isArray(rawMovie.showtimes) && rawMovie.showtimes.length > 0
      ? rawMovie.showtimes
      : DEFAULT_SHOWTIMES,
    similar: similarRaw.slice(0, 4).map((item) => normalizeMovie(item)).filter(Boolean),
    _normalized: true,
  };
};

// Common function to fetch data from TMDB with AbortController & caching
const fetchFromTMDB = async (endpoint, { signal, skipCache = false } = {}) => {
  const apiKey = getTmdbApiKey();

  if (!apiKey || apiKey === 'your_tmdb_api_key_here') {
    throw new TmdbConfigError(
      'TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file and restart the dev server.'
    );
  }

  if (!skipCache) {
    const cached = responseCache.get(endpoint);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${BASE_URL}${endpoint}${separator}api_key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    if (response.status === 401) {
      throw new TmdbConfigError(
        'Invalid TMDB API key (401 Unauthorized). Verify VITE_TMDB_API_KEY in your .env file.'
      );
    }
    if (response.status === 404) {
      const notFoundError = new Error('The requested movie was not found on TMDB.');
      notFoundError.status = 404;
      throw notFoundError;
    }
    throw new Error(`TMDB API Error (${response.status}): Unable to load movie data.`);
  }

  const data = await response.json();
  responseCache.set(endpoint, { data, timestamp: Date.now() });
  return data;
};

// Get popular movies
export const getPopularMovies = (page = 1, options = {}) => {
  return fetchFromTMDB(`/movie/popular?language=en-US&page=${page}`, options);
};

// Get now playing movies
export const getNowPlayingMovies = (page = 1, options = {}) => {
  return fetchFromTMDB(`/movie/now_playing?language=en-US&page=${page}`, options);
};

// Get top rated movies
export const getTopRatedMovies = (page = 1, options = {}) => {
  return fetchFromTMDB(`/movie/top_rated?language=en-US&page=${page}`, options);
};

// Search movies
export const searchMovies = (query, page = 1, options = {}) => {
  return fetchFromTMDB(
    `/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=${page}`,
    options
  );
};

// Get movie details (with credits and recommendations)
export const getMovieDetails = (movieId, options = {}) => {
  return fetchFromTMDB(
    `/movie/${encodeURIComponent(movieId)}?append_to_response=credits,recommendations`,
    options
  );
};
