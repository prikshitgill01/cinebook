import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Protects routes that require an authenticated user session.
 * Redirects unauthenticated users to /login while preserving the intended path.
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: 'Please sign in to access ticket booking and manage your bookings.',
        }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
