# Quellin Studio — Independent Frontend Reconstruction

Independent React + TypeScript + Vite reconstruction of the publicly observable Quellin Studio website (`https://quellin.framer.website/`).

## Stack

- React 19, TypeScript, Vite 8
- React Router v7
- CSS custom properties design token system (`Switzer` + `Roboto Mono`)
- Native `requestAnimationFrame` orbital gallery engine
- Vitest, Playwright, Sharp, Pixelmatch

## Commands

```bash
npm install          # install dependencies
npm run dev          # start dev server
npm run typecheck    # TypeScript check
npm test             # run unit tests
npm run build        # production build to dist/
npm run preview      # preview production build
```

## Research & Verification Scripts

```bash
node scripts/research/discover-and-capture.mjs
node scripts/research/summarize-findings.mjs
node scripts/extraction/download-authorized-assets.mjs
node scripts/testing/verify-and-compare.mjs
```

## Routes

- `/` — Orbital 13-project gallery, numbered category filters `(01)–(04)`, 9-dot navigation
- `/work` — Deep espresso horizontal carousel stage with drag/wheel support
- `/about` — Panoramic desert hero, asymmetric editorial grid, portraits, services, 4 process rows, clients, strip, honors & press
- `/contact` — Two-column layout, dusty-pink rounded form panel, custom ARIA listbox service selector
- `/work/:slug` — All 13 project detail routes (`fieldnote`, `dark-room`, `pixel-garden`, `citrus-club`, `honey-house`, `nocturne`, `plainspoken`, `ridge-cycling-club`, `press-paper`, `lumen`, `sol-kitchen`, `moss`, `wavelength`)

## Environment Variables

- `VITE_CONTACT_ENDPOINT` (optional): POST endpoint for live inquiry submissions. When unset, form validates locally and shows a development preview confirmation message.

## Authorization Note

Reference assets captured from the publicly accessible reference site are stored in `assets-source/original/` and `public/assets/images/projects/` solely for reconstruction research and local verification. Commercial redistribution requires authorization from the rights holder.
