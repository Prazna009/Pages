export default function SettingRow({ label, description, htmlFor, bordered = false, children }) {
  const className = bordered ? 'pg-set-row is-bordered' : 'pg-set-row';

  return (
    <div className={className}>
      <div className="pg-set-row-copy">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="pg-set-row-label">
            {label}
          </label>
        ) : (
          <div className="pg-set-row-label">{label}</div>
        )}
        {description && <p className="pg-set-row-desc">{description}</p>}
      </div>
      <div className="pg-set-row-control">{children}</div>
    </div>
  );
}
