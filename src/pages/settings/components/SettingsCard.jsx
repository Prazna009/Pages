export default function SettingsCard({ eyebrow, meta, variant = 'default', children }) {
  const className = variant === 'danger' ? 'pg-set-card pg-set-card-danger' : 'pg-set-card';

  return (
    <section className={className}>
      {(eyebrow || meta) && (
        <div className="pg-set-card-head">
          {eyebrow && <h2 className="pg-set-eyebrow">{eyebrow}</h2>}
          {meta && <span className="pg-set-meta">{meta}</span>}
        </div>
      )}
      {children}
    </section>
  );
}
