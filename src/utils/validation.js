// Form validation utilities for CineBook

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes an Indian phone number by stripping spaces, hyphens, and +91/0 prefix.
 * @param {string} rawPhone
 * @returns {string}
 */
export const normalizeIndianPhone = (rawPhone = '') => {
  const digits = String(rawPhone).replace(/[\s()-]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
};

/**
 * Validates an email address.
 * @param {string} email
 * @returns {string|null} Error message or null if valid
 */
export const validateEmail = (email) => {
  const trimmed = String(email ?? '').trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. name@example.com).';
  }
  return null;
};

/**
 * Validates a 10-digit Indian mobile number starting with 6-9.
 * @param {string} phone
 * @param {{ required?: boolean }} options
 * @returns {string|null}
 */
export const validateIndianPhone = (phone, { required = true } = {}) => {
  const trimmed = String(phone ?? '').trim();
  if (!trimmed) {
    return required ? 'Phone number is required.' : null;
  }
  const cleaned = normalizeIndianPhone(trimmed);
  if (!INDIAN_PHONE_REGEX.test(cleaned)) {
    return 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
  }
  return null;
};

/**
 * Validates password strength.
 * @param {string} password
 * @param {{ checkStrength?: boolean }} options
 * @returns {string|null}
 */
export const validatePassword = (password, { checkStrength = true } = {}) => {
  const value = String(password ?? '');
  if (!value) {
    return 'Password is required.';
  }
  if (value.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (checkStrength && !(/[A-Za-z]/.test(value) && /\d/.test(value))) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
};

/**
 * Validates full name input.
 * @param {string} name
 * @returns {string|null}
 */
export const validateName = (name) => {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters long.';
  }
  return null;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password, { checkStrength: false });
  if (passwordError) errors.password = passwordError;

  return errors;
};

export const validateSignupForm = ({ fullName, email, phone, password }) => {
  const errors = {};
  const nameError = validateName(fullName);
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const phoneError = validateIndianPhone(phone, { required: true });
  if (phoneError) errors.phone = phoneError;

  const passwordError = validatePassword(password, { checkStrength: true });
  if (passwordError) errors.password = passwordError;

  return errors;
};

export const validateContactForm = ({ name, email, message }) => {
  const errors = {};
  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const trimmedMessage = String(message ?? '').trim();
  if (!trimmedMessage) {
    errors.message = 'Please write your message before sending.';
  } else if (trimmedMessage.length < 10) {
    errors.message = 'Message must be at least 10 characters long.';
  }

  return errors;
};

export const validateBookingForm = ({
  fullName,
  email,
  phone,
  date,
  showtime,
  selectedSeats,
  todayStr,
}) => {
  const errors = {};

  const nameError = validateName(fullName);
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const phoneError = validateIndianPhone(phone, { required: true });
  if (phoneError) errors.phone = phoneError;

  if (!date) {
    errors.date = 'Please select a booking date.';
  } else if (todayStr && date < todayStr) {
    errors.date = 'Booking date cannot be in the past.';
  }

  if (!showtime) {
    errors.showtime = 'Please select a showtime.';
  }

  if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
    errors.seats = 'Please select at least one seat from the cinema layout.';
  }

  return errors;
};
