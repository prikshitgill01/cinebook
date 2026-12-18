import { createSlice, createSelector } from '@reduxjs/toolkit';

const STORAGE_KEY = 'cinebook_bookings';

// Safe localStorage helpers
const getStorageItem = (key, fallback) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(`Error reading ${key} from localStorage:`, e);
    }
  }
  return fallback;
};

const setStorageItem = (key, value) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing ${key} to localStorage:`, e);
    }
  }
};

// Baseline cinema seats occupied for realistic hall demonstration
const DEFAULT_OCCUPIED_SEATS = ['A2', 'A3', 'C7', 'C8', 'F4', 'F5'];

const hasBookingConflict = (bookings, candidate) => {
  if (!candidate || !Array.isArray(candidate.seats) || candidate.seats.length === 0) {
    return true;
  }

  const candidateSeats = new Set(candidate.seats);

  return bookings.some((existing) => {
    if (existing.id === candidate.id || existing.reference === candidate.reference) {
      return true;
    }
    if (existing.status !== 'CONFIRMED') return false;

    const sameShow =
      Number(existing.movieId) === Number(candidate.movieId) &&
      existing.date === candidate.date &&
      existing.showtime === candidate.showtime;

    if (!sameShow) return false;

    return Array.isArray(existing.seats) && existing.seats.some((seat) => candidateSeats.has(seat));
  });
};

const initialState = {
  bookings: getStorageItem(STORAGE_KEY, []),
};

export const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    // Add a newly confirmed booking (prevents duplicates & seat conflicts)
    addBooking: (state, action) => {
      const payload = action.payload;
      if (hasBookingConflict(state.bookings, payload)) {
        return;
      }
      state.bookings.unshift(payload);
      setStorageItem(STORAGE_KEY, state.bookings);
    },
    // Cancel an existing booking (releases its seats immediately)
    cancelBooking: (state, action) => {
      const bookingId = action.payload;
      const target = state.bookings.find(
        (b) => b.id === bookingId || b.reference === bookingId
      );
      if (target && target.status !== 'CANCELLED') {
        target.status = 'CANCELLED';
        target.cancelledAt = new Date().toISOString();
        setStorageItem(STORAGE_KEY, state.bookings);
      }
    },
    clearAllBookings: (state) => {
      state.bookings = [];
      setStorageItem(STORAGE_KEY, state.bookings);
    },
  },
});

export const { addBooking, cancelBooking, clearAllBookings } = bookingSlice.actions;

// Selectors
export const selectAllBookings = (state) => state.bookings.bookings;

export const selectActiveBookings = createSelector([selectAllBookings], (bookings) =>
  bookings.filter((b) => b.status === 'CONFIRMED')
);

export const selectCancelledBookings = createSelector([selectAllBookings], (bookings) =>
  bookings.filter((b) => b.status === 'CANCELLED')
);

export const selectBookingById = (state, bookingId) =>
  state.bookings.bookings.find((b) => b.id === bookingId || b.reference === bookingId);

/**
 * Returns all occupied/booked seats for a given movie, date, and showtime.
 * Cancelled bookings immediately release their seats back to availability.
 */
export const selectBookedSeatsForSlot = createSelector(
  [
    selectAllBookings,
    (_state, movieId) => Number(movieId),
    (_state, _movieId, date) => date,
    (_state, _movieId, _date, showtime) => showtime,
  ],
  (bookings, numMovieId, date, showtime) => {
    const occupied = new Set(DEFAULT_OCCUPIED_SEATS);

    if (!numMovieId || !date || !showtime) {
      return Array.from(occupied);
    }

    bookings.forEach((b) => {
      if (
        Number(b.movieId) === numMovieId &&
        b.date === date &&
        b.showtime === showtime &&
        b.status === 'CONFIRMED'
      ) {
        if (Array.isArray(b.seats)) {
          b.seats.forEach((seat) => occupied.add(seat));
        }
      }
    });

    return Array.from(occupied);
  }
);

export default bookingSlice.reducer;
