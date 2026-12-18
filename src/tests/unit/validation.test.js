import { describe, it, expect } from 'vitest';
import {
  normalizeIndianPhone,
  validateEmail,
  validateIndianPhone,
  validatePassword,
  validateLoginForm,
  validateSignupForm,
  validateContactForm,
  validateBookingForm,
} from '../../utils/validation';

describe('validation utilities', () => {
  it('validates email addresses accurately', () => {
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('bad-email')).toContain('valid email');
    expect(validateEmail('user@domain')).toContain('valid email');
    expect(validateEmail('priya@example.com')).toBeNull();
  });

  it('normalizes and validates 10-digit Indian phone numbers starting with 6-9', () => {
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('9876543210');
    expect(normalizeIndianPhone('09876543210')).toBe('9876543210');

    expect(validateIndianPhone('')).toBe('Phone number is required.');
    expect(validateIndianPhone('1234567890')).toContain('Indian mobile number');
    expect(validateIndianPhone('98765')).toContain('Indian mobile number');
    expect(validateIndianPhone('+91 9876543210')).toBeNull();
    expect(validateIndianPhone('6789012345')).toBeNull();
  });

  it('validates password length and alphanumeric complexity', () => {
    expect(validatePassword('')).toBe('Password is required.');
    expect(validatePassword('abc12')).toContain('at least 6 characters');
    expect(validatePassword('abcdef')).toContain('one letter and one number');
    expect(validatePassword('pass123')).toBeNull();
  });

  it('validates login, signup, contact, and booking forms', () => {
    expect(Object.keys(validateLoginForm({ email: '', password: '' }))).toEqual([
      'email',
      'password',
    ]);
    expect(validateLoginForm({ email: 'a@b.com', password: 'secret' })).toEqual({});

    const signupErrors = validateSignupForm({
      fullName: 'A',
      email: 'bad',
      phone: '123',
      password: 'abc',
    });
    expect(signupErrors).toHaveProperty('fullName');
    expect(signupErrors).toHaveProperty('email');
    expect(signupErrors).toHaveProperty('phone');
    expect(signupErrors).toHaveProperty('password');

    expect(
      validateContactForm({ name: 'Arjun', email: 'arjun@test.com', message: 'Hi' })
    ).toHaveProperty('message');

    const bookingErrors = validateBookingForm({
      fullName: 'Arjun',
      email: 'arjun@test.com',
      phone: '9876543210',
      date: '2020-01-01',
      showtime: '',
      selectedSeats: [],
      todayStr: '2026-12-18',
    });
    expect(bookingErrors).toHaveProperty('date');
    expect(bookingErrors).toHaveProperty('showtime');
    expect(bookingErrors).toHaveProperty('seats');
  });
});
