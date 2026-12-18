import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validateSignupForm, normalizeIndianPhone } from '../utils/validation';
import './Login.css';

function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const handleSignup = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validationErrors = validateSignupForm({ fullName, email, phone, password });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    login({
      name: fullName.trim(),
      email: email.trim(),
      phone: normalizeIndianPhone(phone),
    });

    setIsSubmitting(false);
    submitLockRef.current = false;
    navigate('/movies', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo-icon" aria-hidden="true">
            🎟️
          </span>
          <h1>Join CineBook</h1>
          <p>Create a demo profile to book movie tickets and save favourites.</p>
        </div>

        <div className="auth-info-banner" role="note">
          ℹ️ Frontend demo registration — details are stored locally in your browser only.
        </div>

        <form onSubmit={handleSignup} className="auth-form" noValidate>
          <div className="auth-group">
            <label htmlFor="signup-name">Full Name *</label>
            <input
              id="signup-name"
              type="text"
              placeholder="e.g. Priya Verma"
              value={fullName}
              className={errors.fullName ? 'has-error' : ''}
              aria-invalid={Boolean(errors.fullName)}
              onChange={(e) => {
                setFullName(e.target.value);
                setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
            />
            {errors.fullName && (
              <span className="field-error" role="alert">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="auth-group">
            <label htmlFor="signup-email">Email Address *</label>
            <input
              id="signup-email"
              type="email"
              placeholder="e.g. priya@example.com"
              value={email}
              className={errors.email ? 'has-error' : ''}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: undefined }));
              }}
            />
            {errors.email && (
              <span className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="auth-group">
            <label htmlFor="signup-phone">Indian Mobile Number (10 digits) *</label>
            <input
              id="signup-phone"
              type="tel"
              placeholder="e.g. 9876543210"
              maxLength={13}
              value={phone}
              className={errors.phone ? 'has-error' : ''}
              aria-invalid={Boolean(errors.phone)}
              onChange={(e) => {
                setPhone(e.target.value);
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
            />
            {errors.phone && (
              <span className="field-error" role="alert">
                {errors.phone}
              </span>
            )}
          </div>

          <div className="auth-group">
            <label htmlFor="signup-password">Password *</label>
            <input
              id="signup-password"
              type="password"
              placeholder="Min 6 chars with a letter & number"
              value={password}
              className={errors.password ? 'has-error' : ''}
              aria-invalid={Boolean(errors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
            />
            {errors.password && (
              <span className="field-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
          <Link to="/" className="back-home-link">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
