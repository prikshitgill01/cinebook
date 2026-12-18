import { useState, useMemo, useCallback } from 'react';
import BookingContext from './BookingContext';
import {
  calculateTicketPricing,
  getTodayDateString,
  MAX_SEATS_PER_BOOKING,
} from '../utils/movieHelpers';

export function BookingProvider({ children }) {
  // Initialize today's date lazily to keep render pure
  const [todayStr] = useState(() => getTodayDateString());

  // In-flight booking workflow state
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedShowtime, setSelectedShowtime] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatLimitMessage, setSeatLimitMessage] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
  });
  const [step, setStep] = useState(1);

  const startBooking = useCallback(
    (movie, defaultShowtime = '') => {
      setSelectedMovie(movie);
      setSelectedDate(todayStr);
      setSelectedShowtime(defaultShowtime || (movie?.showtimes?.[0] ?? ''));
      setSelectedSeats([]);
      setSeatLimitMessage('');
      setStep(1);
    },
    [todayStr]
  );

  // Toggle seat selection (enforces max 8 seats per booking, prevents duplicates)
  const toggleSeat = useCallback((seatId) => {
    setSelectedSeats((prevSeats) => {
      if (prevSeats.includes(seatId)) {
        setSeatLimitMessage('');
        return prevSeats.filter((s) => s !== seatId);
      }
      if (prevSeats.length >= MAX_SEATS_PER_BOOKING) {
        setSeatLimitMessage(
          `Maximum ${MAX_SEATS_PER_BOOKING} seats can be selected per booking.`
        );
        return prevSeats;
      }
      setSeatLimitMessage('');
      return [...prevSeats, seatId].sort();
    });
  }, []);

  const clearSeats = useCallback(() => {
    setSelectedSeats([]);
    setSeatLimitMessage('');
  }, []);

  const updateCustomerInfo = useCallback((field, value) => {
    setCustomerInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const resetBooking = useCallback(() => {
    setSelectedMovie(null);
    setSelectedDate(todayStr);
    setSelectedShowtime('');
    setSelectedSeats([]);
    setSeatLimitMessage('');
    setCustomerInfo({ fullName: '', email: '', phone: '' });
    setStep(1);
  }, [todayStr]);

  // Clear selected seats if date or showtime changes so stale selections can't conflict
  const handleDateChange = useCallback((nextDate) => {
    setSelectedDate(nextDate);
    setSelectedSeats([]);
    setSeatLimitMessage('');
  }, []);

  const handleShowtimeChange = useCallback((nextShowtime) => {
    setSelectedShowtime(nextShowtime);
    setSelectedSeats([]);
    setSeatLimitMessage('');
  }, []);

  const pricing = useMemo(
    () => calculateTicketPricing(selectedMovie?.price || 250, selectedSeats),
    [selectedMovie, selectedSeats]
  );

  const value = useMemo(
    () => ({
      todayStr,
      selectedMovie,
      setSelectedMovie,
      selectedDate,
      setSelectedDate: handleDateChange,
      selectedShowtime,
      setSelectedShowtime: handleShowtimeChange,
      selectedSeats,
      seatLimitMessage,
      toggleSeat,
      clearSeats,
      customerInfo,
      setCustomerInfo,
      updateCustomerInfo,
      step,
      setStep,
      startBooking,
      resetBooking,
      pricing,
    }),
    [
      todayStr,
      selectedMovie,
      selectedDate,
      handleDateChange,
      selectedShowtime,
      handleShowtimeChange,
      selectedSeats,
      seatLimitMessage,
      toggleSeat,
      clearSeats,
      customerInfo,
      updateCustomerInfo,
      step,
      startBooking,
      resetBooking,
      pricing,
    ]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export default BookingProvider;
