import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../../config/site';

interface NavigationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const primaryLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/work', label: 'Work' },
  { to: '/contact', label: 'Contact' },
];

export function NavigationPanel({ isOpen, onClose }: NavigationPanelProps) {
  const location = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
      window.clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      id="primary-navigation-panel"
      className="nav-panel"
      role="dialog"
      aria-label="Site navigation"
    >
      <div>
        <div className="nav-panel__top">
          <button
            type="button"
            className="dot-trigger dot-trigger--light"
            aria-label="Close navigation menu"
            aria-expanded="true"
            aria-controls="primary-navigation-panel"
            onClick={onClose}
          >
            <span className="dot-grid dot-grid--close" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, idx) => (
                <span key={idx} />
              ))}
            </span>
          </button>
        </div>

        <nav className="nav-panel__links" aria-label="Primary">
          {primaryLinks.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-panel__link${isActive ? ' nav-panel__link--active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClose}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="nav-panel__secondary">
        <p className="nav-panel__secondary-label">Elsewhere</p>
        <div className="nav-panel__secondary-links">
          <a
            href={siteConfig.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-panel__secondary-link"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${siteConfig.email}`}
            className="nav-panel__secondary-link"
          >
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
