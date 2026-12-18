import { describe, it, expect } from 'vitest';
import {
  filterMovies,
  sortMovies,
  calculateTicketPricing,
  validateSeatSelection,
  formatRuntime,
  isVipSeat,
  generateBookingReference,
} from '../../utils/movieHelpers';

const sampleMovies = [
  {
    id: 1,
    title: 'Interstellar',
    genre: 'Sci-Fi',
    genres: ['Sci-Fi', 'Drama'],
    language: 'English',
    director: 'Christopher Nolan',
    rating: 8.7,
    releaseYear: 2014,
  },
  {
    id: 2,
    title: '3 Idiots',
    genre: 'Comedy',
    genres: ['Comedy', 'Drama'],
    language: 'Hindi',
    director: 'Rajkumar Hirani',
    rating: 8.4,
    releaseYear: 2009,
  },
  {
    id: 3,
    title: 'The Dark Knight',
    genre: 'Action',
    genres: ['Action', 'Crime'],
    language: 'English',
    director: 'Christopher Nolan',
    rating: 9.0,
    releaseYear: 2008,
  },
];

describe('movieHelpers utilities', () => {
  describe('filterMovies', () => {
    it('filters movies by search term across title, language, and director', () => {
      expect(filterMovies(sampleMovies, { searchTerm: 'nolan' })).toHaveLength(2);
      expect(filterMovies(sampleMovies, { searchTerm: 'hindi' })).toHaveLength(1);
      expect(filterMovies(sampleMovies, { searchTerm: 'interstellar' })[0].id).toBe(1);
    });

    it('filters movies by genre including multi-genre arrays', () => {
      expect(filterMovies(sampleMovies, { genre: 'All' })).toHaveLength(3);
      expect(filterMovies(sampleMovies, { genre: 'Drama' })).toHaveLength(2);
      expect(filterMovies(sampleMovies, { genre: 'Action' })).toHaveLength(1);
    });

    it('combines searchTerm and genre filters accurately', () => {
      const result = filterMovies(sampleMovies, { searchTerm: 'nolan', genre: 'Sci-Fi' });
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Interstellar');
    });
  });

  describe('sortMovies', () => {
    it('sorts by rating descending and ascending without mutating input array', () => {
      const originalOrder = sampleMovies.map((m) => m.id);
      const desc = sortMovies(sampleMovies, 'rating-desc');
      const asc = sortMovies(sampleMovies, 'rating-asc');

      expect(desc.map((m) => m.id)).toEqual([3, 1, 2]);
      expect(asc.map((m) => m.id)).toEqual([2, 1, 3]);
      expect(sampleMovies.map((m) => m.id)).toEqual(originalOrder);
    });

    it('sorts alphabetically by title and by release year', () => {
      expect(sortMovies(sampleMovies, 'title-asc').map((m) => m.title)).toEqual([
        '3 Idiots',
        'Interstellar',
        'The Dark Knight',
      ]);
      expect(sortMovies(sampleMovies, 'title-desc').map((m) => m.title)).toEqual([
        'The Dark Knight',
        'Interstellar',
        '3 Idiots',
      ]);
      expect(sortMovies(sampleMovies, 'release-desc').map((m) => m.id)).toEqual([1, 2, 3]);
    });
  });

  describe('calculateTicketPricing', () => {
    it('returns zero totals when no seats are selected', () => {
      const pricing = calculateTicketPricing(250, []);
      expect(pricing).toEqual({
        basePrice: 250,
        vipPrice: 338,
        seatCount: 0,
        subtotal: 0,
        convenienceFee: 0,
        totalAmount: 0,
      });
    });

    it('calculates combined Standard (rows A-D) and VIP (rows E-F) pricing with convenience fees', () => {
      // Base 200 -> VIP = round(200 * 1.35) = 270
      // Seats: A1 (200) + E4 (270) = 470 subtotal + (2 * 20 = 40 fee) = 510 total
      const pricing = calculateTicketPricing(200, ['A1', 'E4']);
      expect(pricing.subtotal).toBe(470);
      expect(pricing.convenienceFee).toBe(40);
      expect(pricing.totalAmount).toBe(510);
      expect(pricing.seatCount).toBe(2);
    });
  });

  describe('validateSeatSelection', () => {
    it('rejects empty selection, over-limit (>8), and already-booked seats', () => {
      expect(validateSeatSelection([], [])).toEqual({
        valid: false,
        error: 'Please select at least one seat.',
      });

      const tooMany = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'B1'];
      expect(validateSeatSelection(tooMany, []).valid).toBe(false);

      const conflict = validateSeatSelection(['B1', 'C7'], ['C7', 'C8']);
      expect(conflict).toEqual({
        valid: false,
        error: 'Seat C7 is already booked for this showtime.',
      });
    });

    it('accepts valid available seats within the limit', () => {
      expect(validateSeatSelection(['B1', 'B2'], ['C7', 'C8'])).toEqual({
        valid: true,
        error: null,
      });
    });
  });

  describe('formatRuntime, isVipSeat & generateBookingReference', () => {
    it('formats runtime minutes and detects VIP rows correctly', () => {
      expect(formatRuntime(169)).toBe('2h 49m');
      expect(formatRuntime(45)).toBe('45m');
      expect(formatRuntime(null)).toBe('');

      expect(isVipSeat('E4')).toBe(true);
      expect(isVipSeat('f1')).toBe(true);
      expect(isVipSeat('A1')).toBe(false);

      expect(generateBookingReference()).toMatch(/^CB-\d{6}$/);
    });
  });
});
