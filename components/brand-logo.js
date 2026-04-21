export function TrendeoLogo({ compact = false, variant = 'light' }) {
  return (
    <div className={`brand-lockup ${compact ? 'brand-lockup-compact' : ''} brand-${variant}`}>
      <div className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" role="img">
          <circle cx="36" cy="20" r="8" className="brand-ring" />
          <path d="M12 45 L26 31 L40 36 L54 18" className="brand-line" />
          <circle cx="26" cy="31" r="4.5" className="brand-dot" />
          <circle cx="40" cy="36" r="4.5" className="brand-dot" />
          <circle cx="54" cy="18" r="4.5" className="brand-dot end" />
        </svg>
      </div>
      {!compact ? (
        <div className="brand-text">
          <strong>claire</strong>
          <span>Trend Intelligence</span>
          <em>AI</em>
        </div>
      ) : (
        <strong>claire</strong>
      )}
    </div>
  );
}
