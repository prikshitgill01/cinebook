import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Movies from '../../pages/Movies';
import { clearTmdbCache } from '../../services/tmdbApi';
import { MOCK_TMDB_MOVIES, renderWithProviders } from '../testUtils';

describe('Movies Search, Loading, Empty & Error States', () => {
  beforeEach(() => {
    clearTmdbCache();
    vi.unstubAllEnvs();
    vi.stubEnv('VITE_TMDB_API_KEY', 'test_tmdb_key_123');
  });

  it('shows loading skeletons first, then renders TMDB catalog on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          page: 1,
          total_pages: 1,
          total_results: 3,
          results: MOCK_TMDB_MOVIES,
        }),
      })
    );

    renderWithProviders(<Movies />);

    expect(screen.getByRole('status', { name: 'Loading movies' })).toBeInTheDocument();
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
  });

  it('displays error state and recovers when user clicks Try Again', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network timeout from TMDB'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          page: 1,
          total_pages: 1,
          total_results: 1,
          results: [MOCK_TMDB_MOVIES[0]],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<Movies />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network timeout from TMDB');

    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('executes debounced TMDB search and handles empty results', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (url.includes('/search/movie')) {
        return {
          ok: true,
          json: async () => ({
            page: 1,
            total_pages: 1,
            total_results: 0,
            results: [],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          page: 1,
          total_pages: 1,
          total_results: 3,
          results: MOCK_TMDB_MOVIES,
        }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<Movies />);
    await screen.findByText('Interstellar');

    const searchInput = screen.getByLabelText(/Search TMDB movies/i);
    await user.type(searchInput, 'UnknownFilmXYZ');

    await waitFor(
      () => {
        expect(fetchMock).toHaveBeenCalledWith(
          expect.stringContaining('/search/movie?query=UnknownFilmXYZ'),
          expect.any(Object)
        );
      },
      { timeout: 1500 }
    );

    expect(
      await screen.findByText(/No movies found on TMDB for "UnknownFilmXYZ"/i)
    ).toBeInTheDocument();
  });

  it('shows TMDB API configuration error when VITE_TMDB_API_KEY is missing', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', '');
    renderWithProviders(<Movies />);

    expect(await screen.findByText('TMDB API Configuration Required')).toBeInTheDocument();
  });
});
