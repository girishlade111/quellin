import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { CollaborationCTA } from '../../components/layout/CollaborationCTA';
import { categoryFilters, projects, type Project } from '../../data/projects';
import { siteConfig } from '../../config/site';
import './HomePage.css';

const ORBIT_SPEED_RAD_PER_SEC = 0.085;

function getOrbitMetrics(width: number, height: number) {
  if (width < 520) {
    return { radiusX: Math.min(width * 0.36, 148), radiusY: Math.min(height * 0.22, 162), thumbW: 44, thumbH: 56 };
  }
  if (width < 900) {
    return { radiusX: Math.min(width * 0.32, 210), radiusY: Math.min(height * 0.27, 210), thumbW: 54, thumbH: 68 };
  }
  const base = Math.min(width * 0.18, height * 0.28, 250);
  return { radiusX: base, radiusY: base * 0.96, thumbW: 62, thumbH: 76 };
}

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [metrics, setMetrics] = useState(() =>
    getOrbitMetrics(window.innerWidth, window.innerHeight)
  );
  const phaseRef = useRef(-Math.PI / 2);
  const pausedRef = useRef(false);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const orderedProjects = useMemo(
    () => [...projects].sort((a, b) => a.orbitOrder - b.orbitOrder),
    []
  );

  useEffect(() => {
    const onResize = () => {
      setMetrics(getOrbitMetrics(window.innerWidth, window.innerHeight));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    pausedRef.current = Boolean(hoveredProject) || menuOpen;
  }, [hoveredProject, menuOpen]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = orderedProjects.length;
    const step = (Math.PI * 2) / total;
    let rafId = 0;
    let lastTime = performance.now();

    const applyPositions = (phase: number) => {
      for (let i = 0; i < total; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const angle = phase + i * step;
        const x = Math.cos(angle) * metrics.radiusX;
        const y = Math.sin(angle) * metrics.radiusY;
        el.style.transform = `translate(${x - metrics.thumbW / 2}px, ${y - metrics.thumbH / 2}px)`;
      }
    };

    applyPositions(phaseRef.current);

    if (reducedMotion) return;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!pausedRef.current && !document.hidden) {
        phaseRef.current += ORBIT_SPEED_RAD_PER_SEC * dt;
        applyPositions(phaseRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [orderedProjects, metrics]);

  const toggleCategory = (id: string) => {
    setActiveCategory((prev) => (prev === id ? null : id));
  };

  return (
    <div className="home-page">
      <SiteHeader onMenuOpenChange={setMenuOpen} />

      <main aria-label="Selected projects orbital gallery">
        <h1 className="sr-only">{siteConfig.brandName} — {siteConfig.tagline}</h1>

        <nav
          className={`home-categories${menuOpen ? ' home-categories--hidden' : ''}`}
          aria-label="Filter projects by category"
        >
          {categoryFilters.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`home-category-btn${isActive ? ' home-category-btn--active' : ''}`}
                aria-pressed={isActive}
                onClick={() => toggleCategory(cat.id)}
              >
                <span>({cat.number})</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="home-orbit-stage" aria-label="Project orbit">
          <div className="home-orbit-ring">
            <div
              className={`home-orbit-center-label${hoveredProject ? ' home-orbit-center-label--visible' : ''}`}
              aria-live="polite"
            >
              {hoveredProject && (
                <>
                  <div className="home-orbit-center-label__cat">{hoveredProject.category}</div>
                  <div className="home-orbit-center-label__title">{hoveredProject.title}</div>
                </>
              )}
            </div>

            {orderedProjects.map((project, idx) => {
              const dimmed =
                activeCategory !== null && project.categoryGroup !== activeCategory;
              return (
                <Link
                  key={project.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  to={`/work/${project.slug}`}
                  className={`orbit-thumb${dimmed ? ' orbit-thumb--dimmed' : ''}`}
                  style={{ width: metrics.thumbW, height: metrics.thumbH }}
                  aria-label={`${project.title}, ${project.category}`}
                  onMouseEnter={() => setHoveredProject(project)}
                  onMouseLeave={() => setHoveredProject(null)}
                  onFocus={() => setHoveredProject(project)}
                  onBlur={() => setHoveredProject(null)}
                >
                  <img
                    src={project.thumbnail}
                    alt={project.title}
                    width={metrics.thumbW}
                    height={metrics.thumbH}
                    loading="eager"
                    decoding="async"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        <p className="home-intro">{siteConfig.introCopy}</p>
        <CollaborationCTA variant="lightCanvas" fixed />
        <div className="home-ref-badge">{siteConfig.referenceNote}</div>
      </main>
    </div>
  );
}
