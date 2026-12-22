import { Link } from 'react-router-dom';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { SiteFooter } from '../../components/layout/SiteFooter';

export function NotFoundPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '120px 24px',
          textAlign: 'center',
        }}
      >
        <p className="font-mono-label" style={{ color: 'var(--color-text-secondary)' }}>
          404
        </p>
        <h1
          style={{
            fontSize: 'clamp(36px, 5vw, 64px)',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            color: 'var(--color-text-muted)',
          }}
        >
          Page not found
        </h1>
        <Link to="/" className="collab-cta">
          <span className="collab-cta__dot" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
