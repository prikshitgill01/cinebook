import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getPopularMovies,
  getNowPlayingMovies,
  getTopRatedMovies,
  searchMovies,
  getMovieDetails,
  normalizeMovie,
  getImageUrl,
  clearTmdbCache,
  TmdbConfigError,
} from '../../services/tmdbApi';
import { MOCK_TMDB_MOVIES, MOCK_TMDB_DETAILS } from '../testUtils';

describe('tmdbApi service', () => {
  beforeEach(() => {
    clearTmdbCache();
    vi.unstubAllEnvs();
    vi.stubEnv('VITE_TMDB_API_KEY', 'test_tmdb_key_123');
  });

  it('throws TmdbConfigError when VITE_TMDB_API_KEY is missing', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', '');
    await expect(getPopularMovies()).rejects.toThrow(TmdbConfigError);
  });

  it('fetches popular, now playing, top rated, search, and movie details from TMDB', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ page: 1, total_pages: 5, total_results: 100, results: MOCK_TMDB_MOVIES }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const popular = await getPopularMovies(2);
    expect(popular.results).toHaveLength(3);
    expect(fetchMock.mock.calls[0][0]).toContain('/movie/popular');
    expect(fetchMock.mock.calls[0][0]).toContain('page=2');

    await getNowPlayingMovies(1);
    expect(fetchMock.mock.calls[1][0]).toContain('/movie/now_playing');

    await getTopRatedMovies(1);
    expect(fetchMock.mock.calls[2][0]).toContain('/movie/top_rated');

    await searchMovies('Dark Knight', 1);
    expect(fetchMock.mock.calls[3][0]).toContain('/search/movie?query=Dark%20Knight');

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_TMDB_DETAILS[157336],
    });
    const details = await getMovieDetails(157336);
    expect(details.title).toBe('Interstellar');
    expect(fetchMock.mock.calls[4][0]).toContain('/movie/157336');
  });

  it('handles 401 invalid API key and 404 not found errors cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({ ok: false, status: 401 })
    );
    await expect(getPopularMovies(1, { skipCache: true })).rejects.toThrow(TmdbConfigError);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({ ok: false, status: 404 })
    );
    await expect(getMovieDetails(99999999, { skipCache: true })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('normalizes raw TMDB movie payloads and builds image URLs safely', () => {
    const normalized = normalizeMovie(MOCK_TMDB_DETAILS[157336]);
    expect(normalized.id).toBe(157336);
    expect(normalized.genre).toBe('Sci-Fi');
    expect(normalized.director).toBe('Christopher Nolan');
    expect(normalized.duration).toBe('2h 49m');
    expect(normalized.cast).toContain('Matthew McConaughey');
    expect(normalized.image).toBe('https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg');
    expect(getImageUrl(null)).toBeNull();
  });
});
