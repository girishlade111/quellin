export interface Project {
  id: string;
  slug: string;
  title: string;
  category: 'Web Design' | 'Brand Identity' | 'Packaging' | 'Logo Design';
  categoryGroup: 'Identity' | 'Logo' | 'Packaging' | 'Web';
  year: string;
  summary: string;
  deliverables: string[];
  thumbnail: string;
  gallery: string[];
  orbitOrder: number;
  workOrder: number;
  nextProjectSlug: string;
  referenceUrl: string;
}

const img = (n: number) => `/assets/images/projects/asset-${String(n).padStart(3, '0')}.webp`;

export const projects: Project[] = [
  {
    id: 'fieldnote',
    slug: 'fieldnote',
    title: 'Fieldnote',
    category: 'Web Design',
    categoryGroup: 'Web',
    year: '2025',
    summary:
      'Editorial architecture website designed around quiet typography, full-bleed spatial photography, and calm project pacing.',
    deliverables: ['Web Design', 'Art Direction', 'Design System'],
    thumbnail: img(1),
    gallery: [img(1), img(2), img(4), img(6), img(9)],
    orbitOrder: 0,
    workOrder: 0,
    nextProjectSlug: 'dark-room',
    referenceUrl: 'https://quellin.framer.website/work/fieldnote',
  },
  {
    id: 'dark-room',
    slug: 'dark-room',
    title: 'Dark Room',
    category: 'Web Design',
    categoryGroup: 'Web',
    year: '2025',
    summary:
      'Photography-first portfolio website built to give moody editorial sequences room to breathe across desktop and mobile.',
    deliverables: ['Web Design', 'Interaction Direction', 'Content Adaptation'],
    thumbnail: img(2),
    gallery: [img(2), img(3), img(5), img(7), img(10)],
    orbitOrder: 1,
    workOrder: 1,
    nextProjectSlug: 'pixel-garden',
    referenceUrl: 'https://quellin.framer.website/work/dark-room',
  },
  {
    id: 'pixel-garden',
    slug: 'pixel-garden',
    title: 'Pixel Garden',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2025',
    summary:
      'Playful identity system bridging botanical calm and nostalgic arcade geometry for a neighborhood plant bar.',
    deliverables: ['Brand Identity', 'Brand Guidelines', 'Art Direction'],
    thumbnail: img(3),
    gallery: [img(3), img(4), img(6), img(8), img(11)],
    orbitOrder: 2,
    workOrder: 2,
    nextProjectSlug: 'citrus-club',
    referenceUrl: 'https://quellin.framer.website/work/pixel-garden',
  },
  {
    id: 'citrus-club',
    slug: 'citrus-club',
    title: 'Citrus Club',
    category: 'Packaging',
    categoryGroup: 'Packaging',
    year: '2025',
    summary:
      'Tactile packaging system for small-batch sparkling citrus beverages anchored by warm colour blocking and crisp mono labels.',
    deliverables: ['Packaging Design', 'Brand Identity', 'Campaign Visuals'],
    thumbnail: img(4),
    gallery: [img(4), img(5), img(7), img(9), img(12)],
    orbitOrder: 3,
    workOrder: 3,
    nextProjectSlug: 'honey-house',
    referenceUrl: 'https://quellin.framer.website/work/citrus-club',
  },
  {
    id: 'honey-house',
    slug: 'honey-house',
    title: 'Honey House',
    category: 'Packaging',
    categoryGroup: 'Packaging',
    year: '2025',
    summary:
      'Grounded packaging and label architecture for an independent apiary celebrating seasonal harvests and honest materials.',
    deliverables: ['Packaging Design', 'Art Direction', 'Print Specs'],
    thumbnail: img(5),
    gallery: [img(5), img(6), img(8), img(10), img(13)],
    orbitOrder: 4,
    workOrder: 4,
    nextProjectSlug: 'nocturne',
    referenceUrl: 'https://quellin.framer.website/work/honey-house',
  },
  {
    id: 'nocturne',
    slug: 'nocturne',
    title: 'Nocturne',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2024',
    summary:
      'Intimate visual identity for a late-night listening bar built on warm shadows, restrained typography, and atmospheric print.',
    deliverables: ['Brand Identity', 'Menus & Print', 'Campaign Visuals'],
    thumbnail: img(6),
    gallery: [img(6), img(7), img(9), img(11), img(14)],
    orbitOrder: 5,
    workOrder: 5,
    nextProjectSlug: 'plainspoken',
    referenceUrl: 'https://quellin.framer.website/work/nocturne',
  },
  {
    id: 'plainspoken',
    slug: 'plainspoken',
    title: 'Plainspoken',
    category: 'Web Design',
    categoryGroup: 'Web',
    year: '2024',
    summary:
      'Editorial publishing website crafted for long-form essays, sharp grid rhythm, and effortless reading across devices.',
    deliverables: ['Web Design', 'Typography System', 'Editorial Grid'],
    thumbnail: img(7),
    gallery: [img(7), img(8), img(10), img(12), img(1)],
    orbitOrder: 6,
    workOrder: 6,
    nextProjectSlug: 'ridge-cycling-club',
    referenceUrl: 'https://quellin.framer.website/work/plainspoken',
  },
  {
    id: 'ridge-cycling-club',
    slug: 'ridge-cycling-club',
    title: 'Ridge Cycling Club',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2024',
    summary:
      'Durable identity and kit graphics for a road-cycling collective defined by alpine routes and utilitarian clarity.',
    deliverables: ['Brand Identity', 'Apparel Direction', 'Digital Collateral'],
    thumbnail: img(8),
    gallery: [img(8), img(9), img(11), img(13), img(2)],
    orbitOrder: 7,
    workOrder: 7,
    nextProjectSlug: 'press-paper',
    referenceUrl: 'https://quellin.framer.website/work/ridge-cycling-club',
  },
  {
    id: 'press-paper',
    slug: 'press-paper',
    title: 'Press & Paper',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2024',
    summary:
      'Material-led identity for a letterpress studio pairing tactile paper stocks with disciplined monospaced cataloging.',
    deliverables: ['Brand Identity', 'Print Collateral', 'Art Direction'],
    thumbnail: img(9),
    gallery: [img(9), img(10), img(12), img(14), img(3)],
    orbitOrder: 8,
    workOrder: 8,
    nextProjectSlug: 'lumen',
    referenceUrl: 'https://quellin.framer.website/work/press-paper',
  },
  {
    id: 'lumen',
    slug: 'lumen',
    title: 'Lumen',
    category: 'Packaging',
    categoryGroup: 'Packaging',
    year: '2024',
    summary:
      'Minimalist mineral skincare packaging balancing sculptural vessel forms with quiet typographic precision.',
    deliverables: ['Packaging Design', 'Brand Guidelines', 'Art Direction'],
    thumbnail: img(10),
    gallery: [img(10), img(11), img(13), img(1), img(4)],
    orbitOrder: 9,
    workOrder: 9,
    nextProjectSlug: 'sol-kitchen',
    referenceUrl: 'https://quellin.framer.website/work/lumen',
  },
  {
    id: 'sol-kitchen',
    slug: 'sol-kitchen',
    title: 'Sol Kitchen',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2024',
    summary:
      'Warm neighborhood bakery and kitchen identity rooted in golden morning light, honest photography, and clean packaging.',
    deliverables: ['Brand Identity', 'Packaging Design', 'Signage'],
    thumbnail: img(11),
    gallery: [img(11), img(12), img(14), img(2), img(5)],
    orbitOrder: 10,
    workOrder: 10,
    nextProjectSlug: 'moss',
    referenceUrl: 'https://quellin.framer.website/work/sol-kitchen',
  },
  {
    id: 'moss',
    slug: 'moss',
    title: 'Moss',
    category: 'Brand Identity',
    categoryGroup: 'Identity',
    year: '2024',
    summary:
      'Botanical garden and visitor-center identity drawing from earthy palettes, seasonal photography, and calm wayfinding.',
    deliverables: ['Brand Identity', 'Wayfinding', 'Campaign Visuals'],
    thumbnail: img(12),
    gallery: [img(12), img(13), img(1), img(3), img(6)],
    orbitOrder: 11,
    workOrder: 11,
    nextProjectSlug: 'wavelength',
    referenceUrl: 'https://quellin.framer.website/work/moss',
  },
  {
    id: 'wavelength',
    slug: 'wavelength',
    title: 'Wavelength',
    category: 'Logo Design',
    categoryGroup: 'Logo',
    year: '2024',
    summary:
      'Distinctive mark and flexible identity system for an independent radio station built for digital and physical sound.',
    deliverables: ['Logo Design', 'Identity System', 'Motion Graphics'],
    thumbnail: img(13),
    gallery: [img(13), img(14), img(2), img(4), img(7)],
    orbitOrder: 12,
    workOrder: 12,
    nextProjectSlug: 'fieldnote',
    referenceUrl: 'https://quellin.framer.website/work/wavelength',
  },
];

export const categoryFilters = [
  { id: 'Identity', number: '01', label: 'Identity' },
  { id: 'Logo', number: '02', label: 'Logo' },
  { id: 'Packaging', number: '03', label: 'Packaging' },
  { id: 'Web', number: '04', label: 'Web' },
] as const;

export const getProjectBySlug = (slug: string | undefined) =>
  projects.find((p) => p.slug === slug);
