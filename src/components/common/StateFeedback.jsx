import './StateFeedback.css';

export function MovieSkeletonGrid({ count = 8 }) {
  return (
    <div className="skeleton-grid" role="status" aria-label="Loading movies">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-poster shimmer" />
          <div className="skeleton-body">
            <div className="skeleton-line title shimmer" />
            <div className="skeleton-line meta shimmer" />
            <div className="skeleton-line actions shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading CineBook...' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="spinner-ring" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load content',
  message,
  isConfigError = false,
  onRetry,
}) {
  return (
    <div
      className={`state-feedback-card ${isConfigError ? 'config-error' : 'api-error'}`}
      role="alert"
    >
      <span className="feedback-icon" aria-hidden="true">
        {isConfigError ? '🔑' : '⚠️'}
      </span>
      <h3>{isConfigError ? 'TMDB API Configuration Required' : title}</h3>
      <p>{message}</p>
      {isConfigError && (
        <p className="config-hint">
          Ensure <code>VITE_TMDB_API_KEY</code> is set in your <code>.env</code> file (see{' '}
          <code>.env.example</code>) and restart the Vite server.
        </p>
      )}
      {onRetry && (
        <button type="button" className="retry-btn" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = '🎞️', title, message, action }) {
  return (
    <div className="state-feedback-card empty-state" role="status">
      <span className="feedback-icon" aria-hidden="true">
        {icon}
      </span>
      {title && <h3>{title}</h3>}
      <p>{message}</p>
      {action}
    </div>
  );
}
