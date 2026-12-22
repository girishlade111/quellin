import { Link } from 'react-router-dom';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { SiteFooter } from '../../components/layout/SiteFooter';
import { aboutContent } from '../../data/studio';
import './AboutPage.css';

export function AboutPage() {
  return (
    <div className="about-page">
      <SiteHeader />

      <main>
        <div className="about-hero-wrap">
          <div className="about-hero">
            <img src={aboutContent.heroImage} alt="Warm desert sandstone formations" />
            <div className="about-hero__scrim" aria-hidden="true" />
            <h1 className="about-hero__title">
              {aboutContent.heroTitle}
              <sup>®</sup>
            </h1>
          </div>
        </div>

        <nav className="about-subnav" aria-label="Page sections">
          {aboutContent.sectionNav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>

        <section id="about" className="about-intro">
          <div>
            <p className="eyebrow">{aboutContent.introEyebrow}</p>
            <p className="about-intro__copy">{aboutContent.introText}</p>
          </div>
          <div className="about-values">
            <p className="eyebrow">{aboutContent.valuesEyebrow}</p>
            <ul>
              {aboutContent.values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="team" className="about-team" aria-label="Studio team">
          {aboutContent.team.map((member) => (
            <div key={member.name} className={`team-row team-row--${member.align}`}>
              <figure className="team-card">
                <div className="team-card__img">
                  <img src={member.image} alt={member.name} loading="lazy" />
                </div>
                <figcaption className="team-card__caption">
                  <span className="team-card__name">{member.name}</span>
                  <span className="team-card__role">{member.role}</span>
                </figcaption>
              </figure>
            </div>
          ))}
        </section>

        <section id="service" className="about-services">
          <div className="about-industries">
            <p className="eyebrow">Industries</p>
            <ul>
              {aboutContent.industries.map((ind) => (
                <li key={ind}>{ind}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">Service</p>
            <ul className="about-service-list">
              {aboutContent.services.map((svc) => (
                <li key={svc}>{svc}</li>
              ))}
            </ul>
          </div>

          <div className="about-service-side">
            <img src={aboutContent.serviceSideImage} alt="Studio still life detail" loading="lazy" />
          </div>
        </section>

        <section id="approach" className="about-process" aria-label="Process">
          {aboutContent.process.map((step) => (
            <article key={step.id} className="process-row">
              <div className="process-row__img">
                <img src={step.image} alt={step.phase} loading="lazy" />
              </div>

              <div className="process-row__phases" aria-hidden="true">
                {aboutContent.process.map((p) => (
                  <span key={p.id} className={p.id === step.id ? 'is-active' : undefined}>
                    {p.phase}
                  </span>
                ))}
              </div>

              <div>
                <h2 className="process-row__heading">{step.heading}</h2>
                <p className="process-row__body">{step.body}</p>
              </div>
            </article>
          ))}
        </section>

        <section id="clients" className="about-clients">
          <h2 className="about-clients__statement">{aboutContent.clientStatement}</h2>
          <div className="about-clients__grid">
            <ul className="about-clients__list">
              {aboutContent.clients.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="about-clients__preview">
              <img src={aboutContent.clientPreviewImage} alt="Selected client work" loading="lazy" />
            </div>
          </div>
        </section>

        <section className="about-strip" aria-label="Selected project thumbnails">
          <div className="about-strip__track">
            {aboutContent.portfolioStrip.map((item) => (
              <Link key={item.slug} to={`/work/${item.slug}`} className="about-strip__item">
                <img src={item.image} alt={item.alt} loading="lazy" />
              </Link>
            ))}
          </div>
        </section>

        <section id="honors" className="about-honors">
          <div>
            <p className="eyebrow">Honors</p>
            <table className="honors-table">
              <tbody>
                {aboutContent.honors.map((h) => (
                  <tr key={h.org}>
                    <td>{h.org}</td>
                    <td>{h.award}</td>
                    <td>{h.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <p className="eyebrow">Press</p>
            <ul className="press-list">
              {aboutContent.press.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
