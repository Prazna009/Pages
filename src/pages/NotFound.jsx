import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        textAlign: 'center',
        backgroundColor: 'var(--bg-page)',
        color: 'var(--text-body)',
        gap: '12px',
      }}
    >
      <p
        style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}
      >
        404
      </p>
      <h1
        style={{
          margin: 0,
          fontFamily: 'var(--font-heading)',
          fontSize: '2.1rem',
          fontWeight: 500,
          color: 'var(--text-heading)',
        }}
      >
        This page isn&apos;t in your journal
      </h1>
      <p
        style={{
          margin: 0,
          maxWidth: '360px',
          fontSize: '0.92rem',
          lineHeight: 1.6,
          color: 'var(--text-muted)',
        }}
      >
        The link may be broken or moved. Let&apos;s head back to your Home page.
      </p>
      <Link
        to="/"
        style={{
          marginTop: '8px',
          padding: '10px 22px',
          borderRadius: '999px',
          backgroundColor: 'var(--accent-strong)',
          color: 'var(--accent-fg)',
          fontSize: '0.86rem',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        Back to Home →
      </Link>
    </main>
  );
}

export default NotFound;
