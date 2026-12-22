import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/site';

interface CollaborationCTAProps {
  variant?: 'lightCanvas' | 'darkStage' | 'footer';
  fixed?: boolean;
}

export function CollaborationCTA({
  variant = 'lightCanvas',
  fixed = false,
}: CollaborationCTAProps) {
  const classes = [
    'collab-cta',
    variant === 'darkStage' ? 'collab-cta--darkStage' : '',
    fixed ? 'collab-cta--fixed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link to="/contact" className={classes}>
      <span className="collab-cta__dot" aria-hidden="true" />
      <span>{siteConfig.ctaLabel}</span>
    </Link>
  );
}
