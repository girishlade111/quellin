import { siteConfig } from '../../config/site';
import { CollaborationCTA } from './CollaborationCTA';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__left">
        <div>{siteConfig.studioTitle}</div>
        <div>Identity, packaging &amp; web</div>
      </div>

      <div className="site-footer__center">
        <div className="availability-indicator">
          <span className="availability-indicator__dot" aria-hidden="true" />
          <span>{siteConfig.availabilityLabel}</span>
        </div>
        <CollaborationCTA variant="footer" />
      </div>

      <div className="site-footer__right">
        <div>{siteConfig.copyright}</div>
        <div>{siteConfig.referenceNote}</div>
      </div>
    </footer>
  );
}
