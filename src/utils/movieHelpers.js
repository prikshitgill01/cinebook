// Domain utilities for movie filtering, sorting, pricing, and seat validation

export const MAX_SEATS_PER_BOOKING = 8;
export const CONVENIENCE_FEE_PER_SEAT = 20;
export const VIP_ROW_MULTIPLIER = 1.35;
export const VIP_ROWS = ['E', 'F'];

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 * @returns {string}
 */
export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Formats movie runtime minutes (e.g. 169 -> "2h 49m").
 * @param {number|null|undefined} minutes
 * @returns {string}
 */
export const formatRuntime = (minutes) => {
  if (!minutes || Number.isNaN(Number(minutes))) return '';
  const total = Number(minutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

/**
 * Checks whether a seat ID belongs to a VIP row (E or F).
 * @param {string} seatId
 * @returns {boolean}
 */
export const isVipSeat = (seatId) => VIP_ROWS.includes(String(seatId ?? '').charAt(0).toUpperCase());

/**
 * Calculates subtotal, convenience fee, and total ticket pricing.
 * @param {number} basePrice
 * @param {string[]} selectedSeats
 * @returns {{ basePrice: number, vipPrice: number, seatCount: number, subtotal: number, convenienceFee: number, totalAmount: number }}
 */
export const calculateTicketPricing = (basePrice = 250, selectedSeats = []) => {
  const safeBase = Number(basePrice) > 0 ? Number(basePrice) : 250;
  const vipPrice = Math.round(safeBase * VIP_ROW_MULTIPLIER);
  const seats = Array.isArray(selectedSeats) ? selectedSeats : [];

  const subtotal = seats.reduce((sum, seat) => {
    return sum + (isVipSeat(seat) ? vipPrice : safeBase);
  }, 0);

  const seatCount = seats.length;
  const convenienceFee = seatCount > 0 ? seatCount * CONVENIENCE_FEE_PER_SEAT : 0;

  return {
    basePrice: safeBase,
    vipPrice,
    seatCount,
    subtotal,
    convenienceFee,
    totalAmount: subtotal + convenienceFee,
  };
};

/**
 * Validates seat selection against booked seats and max seat limit.
 * @param {string[]} selectedSeats
 * @param {string[]} bookedSeats
 * @param {number} maxSeats
 * @returns {{ valid: boolean, error: string|null }}
 */
export const validateSeatSelection = (
  selectedSeats = [],
  bookedSeats = [],
  maxSeats = MAX_SEATS_PER_BOOKING
) => {
  if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
    return { valid: false, error: 'Please select at least one seat.' };
  }
  if (selectedSeats.length > maxSeats) {
    return { valid: false, error: `You can select a maximum of ${maxSeats} seats per booking.` };
  }
  const bookedSet = new Set(bookedSeats);
  const conflict = selectedSeats.find((seat) => bookedSet.has(seat));
  if (conflict) {
    return { valid: false, error: `Seat ${conflict} is already booked for this showtime.` };
  }
  return { valid: true, error: null };
};

/**
 * Filters movies by search query and genre.
 * @param {Array} movies
 * @param {{ searchTerm?: string, genre?: string }} filters
 * @returns {Array}
 */
export const filterMovies = (movies = [], { searchTerm = '', genre = 'All' } = {}) => {
  const normalizedTerm = String(searchTerm ?? '').trim().toLowerCase();

  return movies.filter((movie) => {
    const matchesGenre =
      !genre ||
      genre === 'All' ||
      movie.genre === genre ||
      (Array.isArray(movie.genres) && movie.genres.includes(genre));

    if (!matchesGenre) return false;

    if (!normalizedTerm) return true;

    const searchableFields = [
      movie.title,
      movie.genre,
      ...(Array.isArray(movie.genres) ? movie.genres : []),
      movie.language,
      movie.director,
      movie.overview,
      movie.description,
    ];

    return searchableFields.some(
      (field) => typeof field === 'string' && field.toLowerCase().includes(normalizedTerm)
    );
  });
};

/**
 * Sorts movies by rating, title, or release year without mutating the source array.
 * @param {Array} movies
 * @param {string} sortBy
 * @returns {Array}
 */
export const sortMovies = (movies = [], sortBy = 'rating-desc') => {
  return [...movies].sort((a, b) => {
    switch (sortBy) {
      case 'rating-desc':
        return (b.rating ?? 0) - (a.rating ?? 0);
      case 'rating-asc':
        return (a.rating ?? 0) - (b.rating ?? 0);
      case 'title-asc':
        return (a.title ?? '').localeCompare(b.title ?? '');
      case 'title-desc':
        return (b.title ?? '').localeCompare(a.title ?? '');
      case 'release-desc':
        return (b.releaseYear ?? 0) - (a.releaseYear ?? 0);
      default:
        return 0;
    }
  });
};

/**
 * Generates a unique human-readable booking reference code.
 * @returns {string}
 */
export const generateBookingReference = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `CB-${randomDigits}`;
};
