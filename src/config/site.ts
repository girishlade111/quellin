export const siteConfig = {
  brandName: 'Quellin',
  studioTitle: 'Quellin Studio',
  tagline: 'Independent design studio',
  introCopy:
    'Independent design practice focused on brand identity, packaging, and considered digital experiences.',
  email: 'hello@quellin.studio',
  linkedInUrl: 'https://www.linkedin.com',
  availabilityLabel: 'Available for select projects',
  copyright: `© ${new Date().getFullYear()} Quellin Studio`,
  referenceUrl: 'https://quellin.framer.website/',
  referenceNote: 'Independent reconstruction',
  ctaLabel: 'Let’s work together',
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '',
} as const;
