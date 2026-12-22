import { useEffect, useRef, useState } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { SiteFooter } from '../../components/layout/SiteFooter';
import { contactServiceOptions } from '../../data/studio';
import { siteConfig } from '../../config/site';
import './ContactPage.css';

interface FormValues {
  name: string;
  email: string;
  service: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactPage() {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    service: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectOpen, setSelectOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setSelectOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [selectOpen]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!values.name.trim()) next.name = 'Please enter your name.';
    if (!values.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!values.message.trim()) next.message = 'Please share a brief note about your project.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('submitting');
    setStatusMessage('');

    try {
      if (siteConfig.contactEndpoint) {
        const res = await fetch(siteConfig.contactEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Submission failed.');
        setStatus('success');
        setStatusMessage('Inquiry sent. Expect a reply within two business days.');
      } else {
        await new Promise((r) => setTimeout(r, 450));
        setStatus('success');
        setStatusMessage(
          'Development preview: form validated locally. Configure VITE_CONTACT_ENDPOINT to enable live delivery.'
        );
      }
      setValues({ name: '', email: '', service: '', message: '' });
    } catch {
      setStatus('error');
      setStatusMessage('Could not send inquiry. Please email directly or try again.');
    }
  };

  return (
    <div className="contact-page">
      <SiteHeader />

      <main className="contact-main">
        <section>
          <p className="eyebrow">Contact</p>
          <h1 className="contact-headline">
            Have a project in mind? Let’s make it real.
          </h1>
          <p className="contact-description">
            Tell me a little about it: the idea, the timing, anything useful. I reply within two
            business days.
          </p>

          <div className="contact-details">
            <div>
              <p className="eyebrow">Email</p>
              <a href={`mailto:${siteConfig.email}`} className="contact-detail-link">
                {siteConfig.email}
              </a>
            </div>
            <div>
              <p className="eyebrow">Elsewhere</p>
              <a
                href={siteConfig.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-detail-link"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </section>

        <section className="contact-form-panel" aria-label="Project inquiry form">
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-form__row">
              <div className="form-field">
                <label htmlFor="contact-name">Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  className="form-control"
                  value={values.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@studio.com"
                  className="form-control"
                  value={values.email}
                  onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-field" ref={selectRef}>
              <span id="contact-service-label" className="form-field__label">
                Service
              </span>
              <button
                type="button"
                className="form-control service-select__trigger"
                aria-labelledby="contact-service-label"
                aria-haspopup="listbox"
                aria-expanded={selectOpen}
                onClick={() => setSelectOpen((o) => !o)}
              >
                <span className={values.service ? undefined : 'service-select__placeholder'}>
                  {values.service || 'Choose a service'}
                </span>
                <svg
                  className={`service-select__chevron${selectOpen ? ' service-select__chevron--open' : ''}`}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {selectOpen && (
                <ul className="service-select__menu" role="listbox" aria-labelledby="contact-service-label">
                  {contactServiceOptions.map((opt) => (
                    <li key={opt} role="option" aria-selected={values.service === opt}>
                      <button
                        type="button"
                        className="service-select__option"
                        style={{ width: '100%' }}
                        onClick={() => {
                          setValues((v) => ({ ...v, service: opt }));
                          setSelectOpen(false);
                        }}
                      >
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="The idea, the timing, anything useful..."
                className="form-control form-control--textarea"
                value={values.message}
                onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && <span className="form-error">{errors.message}</span>}
            </div>

            <button type="submit" className="contact-submit" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Sending...' : 'Send inquiry'}
            </button>

            {statusMessage && (
              <div
                className={`form-status${status === 'error' ? ' form-status--error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {statusMessage}
              </div>
            )}
          </form>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
