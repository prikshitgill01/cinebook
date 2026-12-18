import { useState, useRef } from 'react';
import { validateContactForm } from '../utils/validation';
import './Contact.css';

function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submitLockRef = useRef(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validationErrors = validateContactForm({ name, email, message });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitted(true);
    setIsSubmitting(false);
    submitLockRef.current = false;
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSubmitted(false);
  };

  return (
    <div className="contact-page">
      <div className="contact-container">
        <h1>Contact Us</h1>
        <p className="contact-tagline">
          Have questions about bookings or showtimes? Send us a message below.
        </p>

        {submitted ? (
          <div className="success-message" role="status" aria-live="polite">
            <span className="success-icon" aria-hidden="true">
              ✅
            </span>
            <h2>Thank you, {name.trim()}!</h2>
            <p>Your inquiry has been recorded. We&apos;ll respond to {email.trim()} shortly.</p>
            <button type="button" className="submit-btn" onClick={handleReset}>
              Send Another Message
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="contact-name">Name *</label>
              <input
                type="text"
                id="contact-name"
                placeholder="Enter your name"
                value={name}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
              {errors.name && (
                <span className="contact-error" role="alert">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Email *</label>
              <input
                type="email"
                id="contact-email"
                placeholder="Enter your email"
                value={email}
                aria-invalid={Boolean(errors.email)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }}
              />
              {errors.email && (
                <span className="contact-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                placeholder="Write your message (min 10 characters)..."
                rows="5"
                value={message}
                aria-invalid={Boolean(errors.message)}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setErrors((prev) => ({ ...prev, message: undefined }));
                }}
              ></textarea>
              {errors.message && (
                <span className="contact-error" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Contact;
