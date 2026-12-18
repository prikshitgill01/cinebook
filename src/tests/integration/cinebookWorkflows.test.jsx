import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from '../../App';
import { clearTmdbCache } from '../../services/tmdbApi';
import { MOCK_TMDB_MOVIES, MOCK_TMDB_DETAILS, renderWithProviders } from '../testUtils';

describe('CineBook End-to-End Integration Workflows', () => {
  beforeEach(() => {
    clearTmdbCache();
    vi.unstubAllEnvs();
    vi.stubEnv('VITE_TMDB_API_KEY', 'test_tmdb_key_123');

    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (url.includes('/search/movie')) {
        const parsed = new URL(url);
        const q = (parsed.searchParams.get('query') || '').toLowerCase();
        const matched = MOCK_TMDB_MOVIES.filter((m) => m.title.toLowerCase().includes(q));
        return {
          ok: true,
          json: async () => ({
            page: 1,
            total_pages: 1,
            total_results: matched.length,
            results: matched,
          }),
        };
      }

      if (url.includes('/movie/popular') || url.includes('/movie/now_playing')) {
        return {
          ok: true,
          json: async () => ({
            page: 1,
            total_pages: 1,
            total_results: MOCK_TMDB_MOVIES.length,
            results: MOCK_TMDB_MOVIES,
          }),
        };
      }

      if (url.includes('/movie/top_rated')) {
        return {
          ok: true,
          json: async () => ({
            page: 1,
            total_pages: 1,
            total_results: MOCK_TMDB_MOVIES.length,
            results: [...MOCK_TMDB_MOVIES].reverse(),
          }),
        };
      }

      const detailMatch = url.match(/\/movie\/(\d+)/);
      if (detailMatch) {
        const movieId = Number(detailMatch[1]);
        const details = MOCK_TMDB_DETAILS[movieId] || MOCK_TMDB_DETAILS[157336];
        return {
          ok: true,
          json: async () => details,
        };
      }

      return { ok: false, status: 404 };
    });

    vi.stubGlobal('fetch', fetchMock);
  });

  it('completes catalog load, debounced search, movie details, protected redirect, seat selection, booking confirmation, my bookings, and cancellation with seat release', async () => {
    const user = userEvent.setup();

    renderWithProviders(<AppRoutes />, {
      route: '/movies',
      initialUser: null,
    });

    // 1. Movie catalog loads
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();

    // 2. User searches for a movie (debounced TMDB search)
    const searchInput = screen.getByLabelText(/Search TMDB movies/i);
    await user.type(searchInput, 'Interstellar');

    expect(await screen.findByText('Interstellar', {}, { timeout: 1500 })).toBeInTheDocument();
    expect(screen.queryByText('The Dark Knight')).not.toBeInTheDocument();

    // 3. User opens movie details
    await user.click(screen.getByRole('link', { name: 'Details' }));
    expect(
      await screen.findByText(/Mankind was born on Earth\. It was never meant to die here\./i)
    ).toBeInTheDocument();
    expect(screen.getByText('Christopher Nolan')).toBeInTheDocument();

    // 4. User selects movie -> ProtectedRoute redirects unauthenticated user to /login -> signs in
    await user.click(screen.getByRole('button', { name: /Book Tickets Now/i }));
    expect(await screen.findByText(/Welcome Back to CineBook/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /One-Click Evaluator Sign-In/i }));

    // Redirected straight to Booking page for Interstellar
    expect(await screen.findByText(/Cinema Seating Map/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Interstellar' })).toBeInTheDocument();

    // 5. User selects seats (B1 Standard + E2 VIP)
    await user.click(screen.getByRole('button', { name: /Seat B1 Standard Available/i }));
    await user.click(screen.getByRole('button', { name: /Seat E2 VIP Available/i }));
    expect(screen.getByText('B1, E2')).toBeInTheDocument();

    // 6. User fills booking details
    const nameInput = screen.getByLabelText(/Full Name/i);
    const emailInput = screen.getByLabelText(/Email Address/i);
    const phoneInput = screen.getByLabelText(/Indian Mobile Number/i);

    await user.clear(nameInput);
    await user.type(nameInput, 'Rohan Mehta');
    await user.clear(emailInput);
    await user.type(emailInput, 'rohan@example.com');
    await user.clear(phoneInput);
    await user.type(phoneInput, '9876543210');

    // 7. User confirms booking
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));
    expect(await screen.findByText('Booking Confirmed!')).toBeInTheDocument();
    const bookingRef = screen.getByText(/^CB-\d{6}$/).textContent;

    // 8. Booking appears in My Bookings
    await user.click(screen.getByRole('button', { name: 'Go to My Bookings' }));
    expect(await screen.findByText(`Ref: ${bookingRef}`)).toBeInTheDocument();
    expect(screen.getByText(/B1, E2/)).toBeInTheDocument();

    // 9. User cancels booking -> seats are released immediately
    await user.click(screen.getByRole('button', { name: 'Cancel Booking' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Cancel' }));

    expect(await screen.findByText(/Seats released to cinema/i)).toBeInTheDocument();

    // Verify B1 and E2 are available again if user re-opens booking for Interstellar
    const nav = screen.getByRole('navigation', { name: 'Main Navigation' });
    await user.click(within(nav).getByRole('link', { name: 'Movies' }));
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();
    const bookButtons = screen.getAllByRole('button', { name: 'Book Now' });
    await user.click(bookButtons[0]);

    const seatB1 = await screen.findByRole('button', { name: /Seat B1 Standard Available/i });
    expect(seatB1).not.toBeDisabled();
  });

  it('adds and removes movies from favourites across catalog and Favourites page', async () => {
    const user = userEvent.setup();

    renderWithProviders(<AppRoutes />, {
      route: '/movies',
    });

    // 10. User adds and removes favourites
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add Interstellar to favourites/i }));

    const nav = screen.getByRole('navigation', { name: 'Main Navigation' });
    await user.click(within(nav).getByRole('link', { name: /Favourites/i }));
    expect(
      await screen.findByRole('heading', { name: /My Favourites Watchlist/i })
    ).toBeInTheDocument();
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remove Interstellar from favourites/i }));
    expect(await screen.findByText('Your Watchlist is Empty')).toBeInTheDocument();
  });
});
