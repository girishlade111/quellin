import { useState, useCallback, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../../config/site';
import { NavigationPanel } from '../navigation/NavigationPanel';

interface SiteHeaderProps {
  onMenuOpenChange?: (open: boolean) => void;
}

export function SiteHeader({ onMenuOpenChange }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const updateOpen = useCallback(
    (next: boolean) => {
      setMenuOpen(next);
      onMenuOpenChange?.(next);
    },
    [onMenuOpenChange]
  );

  useEffect(() => {
    updateOpen(false);
  }, [location.pathname, updateOpen]);

  return (
    <>
      <header className="site-header">
        <Link to="/" className="wordmark" aria-label={`${siteConfig.brandName} home`}>
          {siteConfig.brandName}
        </Link>

        {!menuOpen && (
          <button
            type="button"
            className="dot-trigger"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="primary-navigation-panel"
            onClick={() => updateOpen(true)}
          >
            <span className="dot-grid" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, idx) => (
                <span key={idx} />
              ))}
            </span>
          </button>
        )}
      </header>

      <NavigationPanel isOpen={menuOpen} onClose={() => updateOpen(false)} />
    </>
  );
}
