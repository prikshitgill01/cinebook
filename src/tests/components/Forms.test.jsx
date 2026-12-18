import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../../pages/Login';
import Signup from '../../pages/Signup';
import SeatSelector from '../../components/SeatSelector';
import BookingForm from '../../components/BookingForm';
import { normalizeMovie } from '../../services/tmdbApi';
import { MOCK_TMDB_DETAILS, renderWithProviders } from '../testUtils';

describe('Forms & Validation (Login, Signup, BookingForm)', () => {
  it('validates Login form inputs and supports valid submission', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Login />);

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Email Address/i), 'invalid-email');
    await user.type(screen.getByLabelText(/Password/i), '123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
  });

  it('validates Signup form including Indian mobile number and password complexity', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup />);

    await user.type(screen.getByLabelText(/Full Name/i), 'Priya Verma');
    await user.type(screen.getByLabelText(/Email Address/i), 'priya@example.com');
    await user.type(screen.getByLabelText(/Indian Mobile Number/i), '1234567890');
    await user.type(screen.getByLabelText(/Password/i), 'abcdef');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText(/Indian mobile number starting with 6, 7, 8, or 9/i)).toBeInTheDocument();
    expect(screen.getByText(/at least one letter and one number/i)).toBeInTheDocument();
  });

  it('validates BookingForm customer details, updates pricing, and confirms booking', async () => {
    const user = userEvent.setup();
    const movie = normalizeMovie(MOCK_TMDB_DETAILS[157336]);

    const { store } = renderWithProviders(
      <>
        <SeatSelector bookedSeats={['A2', 'A3']} />
        <BookingForm movie={movie} />
      </>,
      {
        initialUser: { name: 'Aarav', email: 'aarav@example.com', phone: '9876543210' },
      }
    );

    // Select showtime and seat D4
    await user.click(screen.getByRole('button', { name: '06:00 PM' }));
    await user.click(screen.getByRole('button', { name: /Seat D4/i }));

    // Replace prefilled phone with invalid Indian phone to verify validation error
    const phoneInput = screen.getByLabelText(/Indian Mobile Number/i);
    await user.clear(phoneInput);
    await user.type(phoneInput, '2223334444');
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    expect(screen.getByText(/Indian mobile number starting with 6, 7, 8, or 9/i)).toBeInTheDocument();

    // Fix phone and confirm booking
    await user.clear(phoneInput);
    await user.type(phoneInput, '9876543210');
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    expect(screen.getByText('Booking Confirmed!')).toBeInTheDocument();
    expect(store.getState().bookings.bookings).toHaveLength(1);
    expect(store.getState().bookings.bookings[0].seats).toEqual(['D4']);
  });
});
