import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MovieCard from '../../components/MovieCard';
import { normalizeMovie } from '../../services/tmdbApi';
import { MOCK_TMDB_MOVIES, renderWithProviders } from '../testUtils';

describe('MovieCard component', () => {
  const movie = normalizeMovie(MOCK_TMDB_MOVIES[0]);

  it('renders title, genre, rating, language, and toggles favourite state in Redux', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<MovieCard movie={movie} />);

    expect(screen.getByText('Interstellar')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
    expect(screen.getByText(/8\.7/)).toBeInTheDocument();
    expect(screen.getByText(/English/)).toBeInTheDocument();

    const favButton = screen.getByRole('button', {
      name: /Add Interstellar to favourites/i,
    });
    expect(favButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(favButton);
    expect(store.getState().favourites.favouriteIds).toContain(157336);
    expect(
      screen.getByRole('button', { name: /Remove Interstellar from favourites/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows a graceful poster fallback when image fails to load', () => {
    renderWithProviders(<MovieCard movie={movie} />);
    const img = screen.getByAltText('Interstellar poster');
    fireEvent.error(img);

    expect(screen.queryByAltText('Interstellar poster')).not.toBeInTheDocument();
    expect(screen.getAllByText('Interstellar').length).toBeGreaterThanOrEqual(2);
  });
});
