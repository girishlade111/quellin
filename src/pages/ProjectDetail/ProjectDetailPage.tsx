import { Link, useParams } from 'react-router-dom';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { SiteFooter } from '../../components/layout/SiteFooter';
import { getProjectBySlug } from '../../data/projects';
import { NotFoundPage } from '../NotFound/NotFoundPage';
import './ProjectDetailPage.css';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);

  if (!project) return <NotFoundPage />;

  const nextProject = getProjectBySlug(project.nextProjectSlug);

  return (
    <div className="detail-page">
      <SiteHeader />

      <main className="detail-main">
        <Link to="/work" className="detail-back">
          All projects
        </Link>

        <header className="detail-header">
          <div>
            <p className="font-mono-label" style={{ color: 'var(--color-text-secondary)' }}>
              {project.category}
            </p>
            <h1 className="detail-title">{project.title}</h1>
          </div>
          <p className="detail-summary">{project.summary}</p>
        </header>

        <dl className="detail-meta">
          <div>
            <dt>Project Info</dt>
            <dd>{project.category}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>Deliverables</dt>
            <dd>{project.deliverables.join(', ')}</dd>
          </div>
        </dl>

        <section className="detail-gallery" aria-label={`${project.title} gallery`}>
          <div className="detail-gallery__hero">
            <img src={project.gallery[0]} alt={`${project.title} primary view`} />
          </div>
          <div className="detail-gallery__grid">
            {project.gallery.slice(1).map((src, i) => (
              <div key={src + i} className="detail-gallery__item">
                <img src={src} alt={`${project.title} view ${i + 2}`} loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        {nextProject && (
          <div className="detail-next">
            <span className="eyebrow">Next project</span>
            <Link to={`/work/${nextProject.slug}`} className="detail-next__link">
              {nextProject.title}
            </Link>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
