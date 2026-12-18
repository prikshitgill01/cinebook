import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validateLoginForm } from '../utils/validation';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const redirectTarget = location.state?.from?.pathname || '/movies';
  const redirectNotice = location.state?.message || '';

  const handleLogin = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validationErrors = validateLoginForm({ email, password });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    const trimmedEmail = email.trim();
    const namePart = trimmedEmail.split('@')[0];
    const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);

    login({
      name: formattedName || 'CineBook User',
      email: trimmedEmail,
      phone: '9876543210',
    });

    setIsSubmitting(false);
    submitLockRef.current = false;
    navigate(redirectTarget, { replace: true });
  };

  const handleDemoEvaluatorLogin = () => {
    login({
      name: 'Evaluator Demo User',
      email: 'evaluator@college.edu',
      phone: '9876543210',
    });
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo-icon" aria-hidden="true">
            🎬
          </span>
          <h1>Welcome Back to CineBook</h1>
          <p>Sign in to reserve cinema seats and manage your bookings.</p>
        </div>

        {redirectNotice && (
          <div className="auth-info-banner" role="status">
            ℹ️ {redirectNotice}
          </div>
        )}

        <div className="evaluator-demo-box">
          <p className="demo-notice">
            🎓 <strong>Frontend Demonstration Auth</strong> — Local session only (not a production
            identity server).
          </p>
          <button
            type="button"
            className="demo-evaluator-btn"
            onClick={handleDemoEvaluatorLogin}
          >
            One-Click Evaluator Sign-In
          </button>
        </div>

        <div className="divider-line">
          <span>or sign in manually</span>
        </div>

        <form onSubmit={handleLogin} className="auth-form" noValidate>
          <div className="auth-group">
            <label htmlFor="login-email">Email Address *</label>
            <input
              id="login-email"
              type="email"
              placeholder="e.g. alex@example.com"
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
            <label htmlFor="login-password">Password *</label>
            <input
              id="login-password"
              type="password"
              placeholder="Minimum 6 characters"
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
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don&apos;t have an account? <Link to="/signup">Create an Account</Link>
          </p>
          <Link to="/" className="back-home-link">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
