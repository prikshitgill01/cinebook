import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Navbar from '../../components/Navbar';
import { renderWithProviders } from '../testUtils';

describe('Navbar component', () => {
  it('renders brand logo, navigation links, and Login link when logged out', () => {
    renderWithProviders(<Navbar />);

    expect(screen.getByText('CineBook')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Movies' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Favourites/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Bookings/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
  });

  it('displays Redux badge counters and user greeting with logout action when signed in', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Navbar />, {
      initialUser: { name: 'Priya', email: 'priya@example.com', phone: '9876543210' },
      preloadedState: {
        favourites: {
          favouriteIds: [157336, 27205],
          favouriteEntities: {},
        },
        bookings: {
          bookings: [
            { id: 'b1', status: 'CONFIRMED' },
            { id: 'b2', status: 'CANCELLED' },
          ],
        },
      },
    });

    expect(screen.getByTitle('2 favourites')).toHaveTextContent('2');
    expect(screen.getByTitle('1 active bookings')).toHaveTextContent('1');
    expect(screen.getByText(/Priya/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Logout' }));
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
  });
});
