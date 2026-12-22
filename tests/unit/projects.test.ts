import { describe, it, expect } from 'vitest';
import { projects, categoryFilters, getProjectBySlug } from '../../src/data/projects';
import { aboutContent, contactServiceOptions } from '../../src/data/studio';

describe('Quellin project catalog', () => {
  it('contains all 13 discovered projects with unique slugs', () => {
    expect(projects).toHaveLength(13);
    const slugs = new Set(projects.map((p) => p.slug));
    expect(slugs.size).toBe(13);
  });

  it('links every project to a valid nextProjectSlug', () => {
    for (const p of projects) {
      expect(getProjectBySlug(p.nextProjectSlug)).toBeDefined();
    }
  });

  it('exposes the 4 measured category filters', () => {
    expect(categoryFilters.map((c) => c.label)).toEqual([
      'Identity',
      'Logo',
      'Packaging',
      'Web',
    ]);
  });

  it('exposes the 4 browser-measured contact service options', () => {
    expect(contactServiceOptions).toEqual([
      'Brand Identity',
      'Packaging',
      'Logo Design',
      'Web Design',
    ]);
  });

  it('contains all 4 measured process phases', () => {
    expect(aboutContent.process.map((s) => s.phase)).toEqual([
      'Discovery',
      'Direction',
      'System',
      'Delivery',
    ]);
  });
});
