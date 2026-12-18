import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import MovieGrid from '../../components/MovieGrid';
import { normalizeMovie } from '../../services/tmdbApi';
import { MOCK_TMDB_MOVIES, renderWithProviders } from '../testUtils';

describe('MovieGrid component', () => {
  it('renders a grid of MovieCard items', () => {
    const movies = MOCK_TMDB_MOVIES.map(normalizeMovie);
    renderWithProviders(<MovieGrid movies={movies} />);

    expect(screen.getByText('Interstellar')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('The Dark Knight')).toBeInTheDocument();
  });

  it('renders custom empty message when movies list is empty', () => {
    renderWithProviders(<MovieGrid movies={[]} emptyMessage="No TMDB matches found." />);
    expect(screen.getByRole('status')).toHaveTextContent('No TMDB matches found.');
  });
});
