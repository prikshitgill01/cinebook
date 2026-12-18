import { describe, it, expect } from 'vitest';
import bookingReducer, {
  addBooking,
  cancelBooking,
  clearAllBookings,
  selectAllBookings,
  selectActiveBookings,
  selectCancelledBookings,
  selectBookingById,
  selectBookedSeatsForSlot,
} from '../../store/bookingSlice';

const createSampleBooking = (overrides = {}) => ({
  id: 'booking_101',
  reference: 'CB-101010',
  movieId: 157336,
  movieTitle: 'Interstellar',
  date: '2026-12-25',
  showtime: '06:00 PM',
  seats: ['D1', 'D2'],
  seatCount: 2,
  totalAmount: 540,
  status: 'CONFIRMED',
  createdAt: '2026-12-18T10:00:00.000Z',
  ...overrides,
});

describe('bookingSlice reducers and selectors', () => {
  it('adds a booking and marks its seats occupied for the specific showtime', () => {
    const initial = bookingReducer(undefined, clearAllBookings());
    const booking = createSampleBooking();
    const state = { bookings: bookingReducer(initial, addBooking(booking)) };

    expect(selectAllBookings(state)).toHaveLength(1);
    expect(selectActiveBookings(state)).toHaveLength(1);
    expect(selectBookingById(state, 'CB-101010')?.movieTitle).toBe('Interstellar');

    const occupied = selectBookedSeatsForSlot(state, 157336, '2026-12-25', '06:00 PM');
    expect(occupied).toContain('D1');
    expect(occupied).toContain('D2');

    // Different showtime should not have D1, D2 occupied
    const otherShowOccupied = selectBookedSeatsForSlot(state, 157336, '2026-12-25', '09:45 PM');
    expect(otherShowOccupied).not.toContain('D1');
  });

  it('prevents duplicate bookings or overlapping seat conflicts for the same showtime', () => {
    const initial = bookingReducer(undefined, clearAllBookings());
    const first = createSampleBooking();
    const duplicateOverlap = createSampleBooking({
      id: 'booking_102',
      reference: 'CB-202020',
      seats: ['D2', 'D3'],
    });

    let sliceState = bookingReducer(initial, addBooking(first));
    sliceState = bookingReducer(sliceState, addBooking(duplicateOverlap));

    expect(sliceState.bookings).toHaveLength(1);
  });

  it('cancels a booking and immediately releases its seats back to availability', () => {
    const initial = bookingReducer(undefined, clearAllBookings());
    let sliceState = bookingReducer(initial, addBooking(createSampleBooking()));
    sliceState = bookingReducer(sliceState, cancelBooking('booking_101'));

    const rootState = { bookings: sliceState };
    expect(selectActiveBookings(rootState)).toHaveLength(0);
    expect(selectCancelledBookings(rootState)).toHaveLength(1);
    expect(selectBookingById(rootState, 'booking_101')?.status).toBe('CANCELLED');

    const occupiedAfterCancel = selectBookedSeatsForSlot(
      rootState,
      157336,
      '2026-12-25',
      '06:00 PM'
    );
    expect(occupiedAfterCancel).not.toContain('D1');
    expect(occupiedAfterCancel).not.toContain('D2');
  });
});
