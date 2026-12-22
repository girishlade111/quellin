import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const BASE_URL = 'https://quellin.framer.website';
const OUT_DIR = path.resolve('research/reference');

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw, BASE_URL);
    if (u.origin !== BASE_URL) return null;
    u.hash = '';
    u.search = '';
    let p = u.pathname;
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    return u.origin + p;
  } catch {
    return null;
  }
}

async function waitForStable(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.images);
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
              setTimeout(res, 5000);
            })
      )
    );
  });
  await page.waitForTimeout(800);
}

async function extractPageData(page) {
  return await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
      href: a.getAttribute('href'),
      absolute: a.href,
      text: (a.textContent || '').trim().slice(0, 120),
      ariaLabel: a.getAttribute('aria-label'),
      rect: a.getBoundingClientRect().toJSON(),
    }));

    const images = Array.from(document.querySelectorAll('img')).map((img) => {
      const cs = getComputedStyle(img);
      return {
        src: img.getAttribute('src'),
        currentSrc: img.currentSrc,
        srcset: img.getAttribute('srcset'),
        alt: img.alt,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        rect: img.getBoundingClientRect().toJSON(),
        objectFit: cs.objectFit,
        objectPosition: cs.objectPosition,
        borderRadius: cs.borderRadius,
        opacity: cs.opacity,
        filter: cs.filter,
        transform: cs.transform,
      };
    });

    const loadedFonts = Array.from(document.fonts).map((f) => ({
      family: f.family,
      weight: f.weight,
      style: f.style,
      status: f.status,
    }));

    const svgs = Array.from(document.querySelectorAll('svg')).slice(0, 40).map((s) => ({
      width: s.getBoundingClientRect().width,
      height: s.getBoundingClientRect().height,
      viewBox: s.getAttribute('viewBox'),
      ariaLabel: s.getAttribute('aria-label'),
    }));

    const bgImages = [];
    for (const el of Array.from(document.querySelectorAll('*'))) {
      const bg = getComputedStyle(el).backgroundImage;
      if (bg && bg !== 'none' && bg.includes('url(')) {
        bgImages.push({ tag: el.tagName, bg, rect: el.getBoundingClientRect().toJSON() });
      }
    }

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, a, button, label, input, textarea, select')).slice(0, 120).map((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return {
        tag: el.tagName,
        text: (el.textContent || '').trim().slice(0, 160),
        role: el.getAttribute('role'),
        placeholder: el.getAttribute('placeholder'),
        type: el.getAttribute('type'),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderRadius: cs.borderRadius,
        textTransform: cs.textTransform,
        textAlign: cs.textAlign,
        padding: cs.padding,
      };
    }).filter(Boolean);

    const meta = {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
      bodyBg: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      bodyFont: getComputedStyle(document.body).fontFamily,
      scrollHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
    };

    const formDetails = Array.from(document.querySelectorAll('form')).map((form) => {
      const controls = Array.from(form.querySelectorAll('input, select, textarea, button')).map((el) => ({
        tag: el.tagName,
        type: el.getAttribute('type'),
        name: el.getAttribute('name'),
        placeholder: el.getAttribute('placeholder'),
        required: el.hasAttribute('required'),
        ariaLabel: el.getAttribute('aria-label'),
        options: el.tagName === 'SELECT' ? Array.from(el.options).map((o) => ({ value: o.value, text: o.text })) : undefined,
      }));
      return {
        action: form.getAttribute('action'),
        method: form.getAttribute('method'),
        controls,
      };
    });

    const visibleText = (document.body.innerText || '').trim().slice(0, 6000);

    return { meta, links, images, loadedFonts, bgImages, svgs, headings, formDetails, visibleText };
  });
}

async function sampleOrbitMotion(page) {
  const samples = [];
  const timestamps = [0, 250, 500, 1000, 2000, 3500];
  let last = 0;
  for (const t of timestamps) {
    if (t > last) {
      await page.waitForTimeout(t - last);
      last = t;
    }
    const frame = await page.evaluate((ms) => {
      const items = Array.from(document.querySelectorAll('a[href*="/work/"] img, a[href*="/projects/"] img')).map((img) => {
        const a = img.closest('a');
        const r = (a || img).getBoundingClientRect();
        const cs = getComputedStyle(a || img);
        return {
          href: a?.getAttribute('href'),
          x: Math.round(r.x * 10) / 10,
          y: Math.round(r.y * 10) / 10,
          w: Math.round(r.width * 10) / 10,
          h: Math.round(r.height * 10) / 10,
          transform: cs.transform,
          opacity: cs.opacity,
          zIndex: cs.zIndex,
        };
      });
      const animations = document.getAnimations().map((anim) => ({
        id: anim.id,
        playState: anim.playState,
        effect: anim.effect?.getTiming?.(),
      }));
      return { t: ms, items, animCount: animations.length, animations: animations.slice(0, 10) };
    }, t);
    samples.push(frame);
  }
  return samples;
}

async function main() {
  await ensureDir(path.join(OUT_DIR, 'screenshots'));
  await ensureDir(path.join(OUT_DIR, 'pages'));
  await ensureDir(path.join(OUT_DIR, 'styles'));
  await ensureDir(path.join(OUT_DIR, 'network'));
  await ensureDir(path.join(OUT_DIR, 'motion'));
  await ensureDir(path.resolve('research/manifests'));

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();

  const networkAssets = new Map();
  page.on('response', (res) => {
    const url = res.url();
    const ct = res.headers()['content-type'] || '';
    const status = res.status();
    if (
      status >= 200 && status < 300 &&
      (ct.includes('image/') || ct.includes('font/') || url.includes('framerusercontent.com') || url.endsWith('.woff2') || url.endsWith('.woff') || ct.includes('svg'))
    ) {
      networkAssets.set(url, { url, contentType: ct, status, contentLength: res.headers()['content-length'] || null });
    }
  });

  // Check robots.txt and sitemap.xml
  const metaChecks = {};
  for (const extra of ['/robots.txt', '/sitemap.xml']) {
    try {
      const r = await page.request.get(BASE_URL + extra);
      metaChecks[extra] = { status: r.status(), body: (await r.text()).slice(0, 8000) };
    } catch (e) {
      metaChecks[extra] = { status: null, error: String(e) };
    }
  }
  await fs.writeFile(path.join(OUT_DIR, 'network', 'robots-sitemap.json'), JSON.stringify(metaChecks, null, 2));

  // Parse sitemap URLs if available
  const seedUrls = [
    BASE_URL + '/',
    BASE_URL + '/about',
    BASE_URL + '/work',
    BASE_URL + '/contact',
  ];
  if (metaChecks['/sitemap.xml']?.body) {
    const locMatches = metaChecks['/sitemap.xml'].body.matchAll(/<loc>(.*?)<\/loc>/g);
    for (const m of locMatches) {
      const norm = normalizeUrl(m[1]);
      if (norm && !seedUrls.includes(norm)) seedUrls.push(norm);
    }
  }

  const visited = new Set();
  const queue = [...seedUrls];
  const routesReport = {};

  while (queue.length > 0 && visited.size < 30) {
    const targetUrl = queue.shift();
    const norm = normalizeUrl(targetUrl);
    if (!norm || visited.has(norm)) continue;
    visited.add(norm);

    const slug = norm === BASE_URL ? 'home' : norm.replace(BASE_URL + '/', '').replace(/[^a-zA-Z0-9_-]/g, '__');
    console.log(`Inspecting [${visited.size}]: ${norm}`);
    try {
      const resp = await page.goto(norm, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await waitForStable(page);
      const data = await extractPageData(page);
      routesReport[norm] = {
        url: norm,
        slug,
        httpStatus: resp ? resp.status() : null,
        finalUrl: page.url(),
        ...data,
      };

      // Save full screenshot for core pages, viewport for others
      const isCore = ['home', 'about', 'work', 'contact'].includes(slug);
      await page.screenshot({
        path: path.join(OUT_DIR, 'screenshots', `${slug}-desktop-1440.png`),
        fullPage: slug === 'about' || slug === 'contact' || !isCore,
      });

      // Home special captures: orbit motion & menu open
      if (slug === 'home') {
        const motionSamples = await sampleOrbitMotion(page);
        await fs.writeFile(path.join(OUT_DIR, 'motion', 'home-orbit-samples.json'), JSON.stringify(motionSamples, null, 2));

        // Try clicking top-right menu button
        const menuBtn = await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('button, [role="button"], [tabindex="0"]'));
          const candidate = btns.find((b) => {
            const r = b.getBoundingClientRect();
            return r.right > window.innerWidth - 150 && r.top < 120 && r.width > 10 && r.height > 10;
          });
          if (!candidate) return null;
          const r = candidate.getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, ariaLabel: candidate.getAttribute('aria-label') };
        });
        if (menuBtn) {
          await page.mouse.click(menuBtn.x, menuBtn.y);
          await page.waitForTimeout(500);
          await page.screenshot({ path: path.join(OUT_DIR, 'screenshots', 'home-menu-open-1440.png'), fullPage: false });
          const menuData = await page.evaluate(() => ({
            links: Array.from(document.querySelectorAll('a[href]')).map((a) => ({
              text: (a.textContent || '').trim(),
              href: a.getAttribute('href'),
              rect: a.getBoundingClientRect().toJSON(),
              color: getComputedStyle(a).color,
              fontSize: getComputedStyle(a).fontSize,
              fontFamily: getComputedStyle(a).fontFamily,
            })),
          }));
          await fs.writeFile(path.join(OUT_DIR, 'pages', 'home-menu-open.json'), JSON.stringify({ menuBtn, menuData }, null, 2));
        }

        // Mobile screenshot
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(norm, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await waitForStable(page);
        await page.screenshot({ path: path.join(OUT_DIR, 'screenshots', 'home-mobile-390.png'), fullPage: false });
        await page.setViewportSize({ width: 1440, height: 900 });
      }

      if (slug === 'work' || slug === 'contact' || slug === 'about') {
        await page.setViewportSize({ width: 390, height: 844 });
        await waitForStable(page);
        await page.screenshot({ path: path.join(OUT_DIR, 'screenshots', `${slug}-mobile-390.png`), fullPage: slug !== 'work' });
        await page.setViewportSize({ width: 1440, height: 900 });
      }

      // Queue discovered internal links
      for (const l of data.links) {
        const nextNorm = normalizeUrl(l.absolute);
        if (nextNorm && !visited.has(nextNorm) && !queue.includes(nextNorm)) {
          queue.push(nextNorm);
        }
      }
    } catch (err) {
      console.error(`Error on ${norm}:`, err.message);
      routesReport[norm] = { url: norm, slug, error: err.message };
    }
  }

  await browser.close();

  await fs.writeFile(path.join(OUT_DIR, 'pages', 'all-routes-data.json'), JSON.stringify(routesReport, null, 2));
  await fs.writeFile(path.join(OUT_DIR, 'network', 'discovered-assets.json'), JSON.stringify(Array.from(networkAssets.values()), null, 2));
  console.log(`Done. Visited ${visited.size} routes. Captured ${networkAssets.size} network media/font assets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
