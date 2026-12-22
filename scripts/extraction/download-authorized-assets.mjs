import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROUTES_DATA_PATH = path.resolve('research/reference/pages/all-routes-data.json');
const MASTER_DIR = path.resolve('assets-source/original');
const DELIVERY_DIR = path.resolve('public/assets/images/projects');
const MANIFEST_PATH = path.resolve('research/manifests/assets.json');

function baseKey(url) {
  try {
    const u = new URL(url);
    return u.origin + u.pathname;
  } catch {
    return url.split('?')[0];
  }
}

async function fetchWithRetry(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const contentType = res.headers.get('content-type') || '';
      return { buf, contentType, finalUrl: res.url };
    } catch (err) {
      if (i === retries) throw err;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
}

function extFromMime(mime) {
  if (mime.includes('jpeg') || mime.includes('jpg')) return '.jpg';
  if (mime.includes('png')) return '.png';
  if (mime.includes('webp')) return '.webp';
  if (mime.includes('avif')) return '.avif';
  if (mime.includes('svg')) return '.svg';
  return '.bin';
}

async function main() {
  await fs.mkdir(MASTER_DIR, { recursive: true });
  await fs.mkdir(DELIVERY_DIR, { recursive: true });

  const routesData = JSON.parse(await fs.readFile(ROUTES_DATA_PATH, 'utf8'));
  const candidates = new Map();

  for (const [routeUrl, page] of Object.entries(routesData)) {
    if (!page.images) continue;
    for (const img of page.images) {
      const src = img.currentSrc || img.src;
      if (!src || src.startsWith('data:')) continue;
      // Strip Framer resize query params to try getting original master quality
      const key = baseKey(src);
      if (!candidates.has(key)) {
        candidates.set(key, {
          key,
          sourceUrl: key,
          fallbackUrl: src,
          routes: new Set([routeUrl]),
          alts: new Set(img.alt ? [img.alt] : []),
          naturalWidth: img.naturalWidth || 0,
          naturalHeight: img.naturalHeight || 0,
        });
      } else {
        const entry = candidates.get(key);
        entry.routes.add(routeUrl);
        if (img.alt) entry.alts.add(img.alt);
        if ((img.naturalWidth || 0) > entry.naturalWidth) {
          entry.naturalWidth = img.naturalWidth;
          entry.naturalHeight = img.naturalHeight;
          entry.fallbackUrl = src;
        }
      }
    }
  }

  console.log(`Found ${candidates.size} unique image base URLs.`);
  const assets = [];
  const seenHashes = new Map();
  let index = 1;

  for (const cand of candidates.values()) {
    const id = `asset-${String(index).padStart(3, '0')}`;
    index++;
    let downloaded;
    try {
      downloaded = await fetchWithRetry(cand.sourceUrl);
      if (!downloaded.contentType.startsWith('image/')) {
        downloaded = await fetchWithRetry(cand.fallbackUrl);
      }
    } catch {
      try {
        downloaded = await fetchWithRetry(cand.fallbackUrl);
      } catch (e) {
        console.warn(`Failed ${cand.sourceUrl}: ${e.message}`);
        assets.push({
          id,
          sourceUrl: cand.sourceUrl,
          acquisitionStatus: 'FAILED',
          notes: e.message,
          referenceRoutes: Array.from(cand.routes),
        });
        continue;
      }
    }

    const sha256 = crypto.createHash('sha256').update(downloaded.buf).digest('hex');
    if (seenHashes.has(sha256)) {
      const dupId = seenHashes.get(sha256);
      assets.push({
        id,
        sourceUrl: cand.sourceUrl,
        sha256,
        duplicateOf: dupId,
        referenceRoutes: Array.from(cand.routes),
        acquisitionStatus: 'DUPLICATE_SKIPPED',
      });
      continue;
    }
    seenHashes.set(sha256, id);

    const ext = extFromMime(downloaded.contentType);
    const filename = `${id}${ext}`;
    const masterPath = path.join(MASTER_DIR, filename);
    await fs.writeFile(masterPath, downloaded.buf);

    let width = null;
    let height = null;
    let hasAlpha = false;
    let deliveryPath = '';
    if (ext !== '.svg' && ext !== '.bin') {
      try {
        const meta = await sharp(downloaded.buf).metadata();
        width = meta.width || null;
        height = meta.height || null;
        hasAlpha = Boolean(meta.hasAlpha);

        // Create optimized WebP delivery copy (max 1600px wide for large heroes, preserve ratio)
        const deliveryFilename = `${id}.webp`;
        const deliveryAbs = path.join(DELIVERY_DIR, deliveryFilename);
        let pipeline = sharp(downloaded.buf).rotate();
        if (width && width > 1600) {
          pipeline = pipeline.resize({ width: 1600, withoutEnlargement: true });
        }
        await pipeline.webp({ quality: 84 }).toFile(deliveryAbs);
        deliveryPath = `/assets/images/projects/${deliveryFilename}`;
      } catch (e) {
        console.warn(`Sharp failed on ${id}: ${e.message}`);
      }
    }

    assets.push({
      id,
      name: Array.from(cand.alts)[0] || id,
      sourceUrl: cand.sourceUrl,
      finalUrl: downloaded.finalUrl,
      assetType: 'image',
      mimeType: downloaded.contentType,
      originalFilename: path.basename(new URL(cand.sourceUrl).pathname),
      originalWidth: width,
      originalHeight: height,
      originalFileSize: downloaded.buf.length,
      sha256,
      referenceRoutes: Array.from(cand.routes),
      hasTransparency: hasAlpha,
      masterPath: `assets-source/original/${filename}`,
      deliveryPath,
      duplicateOf: null,
      licenseStatus: 'PUBLIC_REFERENCE_REQUIRES_AUTHORIZATION_FOR_COMMERCIAL_REUSE',
      authorizationStatus: 'REFERENCE_INSPECTED',
      originalOrReplacement: 'REFERENCE_ASSET',
      acquisitionStatus: 'DOWNLOADED',
      validationStatus: width && height ? 'VALIDATED' : 'UNVALIDATED',
      implementationStatus: 'PENDING',
    });
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), count: assets.length, assets }, null, 2));
  const okCount = assets.filter((a) => a.acquisitionStatus === 'DOWNLOADED').length;
  console.log(`Done. Downloaded & validated ${okCount} unique assets. Manifest saved to ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
