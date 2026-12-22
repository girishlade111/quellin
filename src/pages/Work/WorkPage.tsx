import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { CollaborationCTA } from '../../components/layout/CollaborationCTA';
import { projects } from '../../data/projects';
import { siteConfig } from '../../config/site';
import './WorkPage.css';

export function WorkPage() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !viewportRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScroll: viewportRef.current.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !viewportRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;
    viewportRef.current.scrollLeft = dragState.current.startScroll - dx;
  };

  const endDrag = () => {
    dragState.current.active = false;
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!viewportRef.current) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      viewportRef.current.scrollLeft += e.deltaY;
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      dragState.current.moved = false;
    }
  };

  return (
    <div className="work-page">
      <SiteHeader />

      <main className="work-stage" aria-label="Selected work gallery">
        <h1 className="sr-only">Work — {siteConfig.brandName}</h1>

        <div
          ref={viewportRef}
          className={`work-carousel-viewport${dragging ? ' work-carousel-viewport--dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={endDrag}
          onWheel={handleWheel}
          role="region"
          aria-label="Horizontal project carousel"
        >
          <div className="work-carousel-track">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/work/${project.slug}`}
                className="work-card"
                onClick={handleCardClick}
                draggable={false}
              >
                <img
                  src={project.thumbnail}
                  alt={project.title}
                  loading="eager"
                  decoding="async"
                />
                <div className="work-card__scrim" aria-hidden="true" />
                <div className="work-card__meta">
                  <div className="work-card__category">{project.category}</div>
                  <div className="work-card__title">{project.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="work-stage__footer">
          <CollaborationCTA variant="darkStage" />
        </div>
        <div className="work-stage__hint" aria-hidden="true">
          Scroll or drag
        </div>
      </main>
    </div>
  );
}
