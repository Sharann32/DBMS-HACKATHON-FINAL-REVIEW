export function Spinner({ size = "sm", className = "" }) {
  if (size === "lg") return <div className={`spinner spinner-lg ${className}`} role="status" aria-label="Loading" />;
  return <div className={`spinner ${className}`} role="status" aria-label="Loading" />;
}

export function PageSpinner({ label = "Loading..." }) {
  return (
    <div className="spinner-page">
      <Spinner size="lg" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonLine({ className = "full" }) {
  return <div className={`skeleton skeleton-line ${className}`} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div className="card" aria-hidden="true">
      <div className="skeleton skeleton-title" />
      <SkeletonLine className="full" />
      <SkeletonLine className="medium" />
      <SkeletonLine className="short" />
    </div>
  );
}

export function SkeletonStatCard() {
  return <div className="stat-card"><div className="skeleton skeleton-stat" aria-hidden="true" /></div>;
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton skeleton-row" />
      ))}
    </div>
  );
}

export function EmptyState({ icon = "📭", title, description, children }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      {title && <h4>{title}</h4>}
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}
