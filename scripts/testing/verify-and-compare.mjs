import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import sharp from 'sharp';
import { spawn } from 'node:child_process';

const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.resolve('research/comparisons/local');
const REF_DIR = path.resolve('research/reference/screenshots');

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Preview server did not start in time');
}

async function computeDiff(refFile, localFile, diffOut) {
  try {
    const refBuf = await sharp(refFile).resize(1440, 900, { fit: 'cover', position: 'top' }).ensureAlpha().raw().toBuffer();
    const locBuf = await sharp(localFile).resize(1440, 900, { fit: 'cover', position: 'top' }).ensureAlpha().raw().toBuffer();
    const diff = new PNG({ width: 1440, height: 900 });
    const diffPixels = pixelmatch(refBuf, locBuf, diff.data, 1440, 900, { threshold: 0.15 });
    const pct = ((diffPixels / (1440 * 900)) * 100).toFixed(2);
    await fs.writeFile(diffOut, PNG.sync.write(diff));
    return Number(pct);
  } catch (e) {
    return null;
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
    shell: true,
    stdio: 'pipe',
  });

  const consoleErrors = [];
  const failedRequests = [];

  try {
    await waitForServer(BASE);
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    const checks = [
      { route: '/', name: 'home', fullPage: false },
      { route: '/work', name: 'work', fullPage: false },
      { route: '/about', name: 'about', fullPage: true },
      { route: '/contact', name: 'contact', fullPage: false },
      { route: '/work/fieldnote', name: 'project-fieldnote', fullPage: false },
      { route: '/work/wavelength', name: 'project-wavelength', fullPage: false },
    ];

    const results = [];
    for (const c of checks) {
      await page.goto(BASE + c.route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(450);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const localShot = path.join(OUT_DIR, `${c.name}-desktop-1440.png`);
      await page.screenshot({ path: localShot, fullPage: c.fullPage });

      // Test menu toggle on home
      if (c.name === 'home') {
        await page.getByRole('button', { name: /open navigation menu/i }).click();
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(OUT_DIR, 'home-menu-open-1440.png') });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
        // Verify category filter works
        await page.getByRole('button', { name: /Identity/i }).click();
        const pressed = await page.getByRole('button', { name: /Identity/i }).getAttribute('aria-pressed');
        results.push({ check: 'home-category-filter', pass: pressed === 'true' });
        await page.getByRole('button', { name: /Identity/i }).click();
      }

      // Test custom service select & validation on contact
      if (c.name === 'contact') {
        await page.getByRole('button', { name: 'Service' }).click();
        await page.getByRole('option', { name: 'Brand Identity' }).click();
        await page.fill('#contact-name', 'Test User');
        await page.fill('#contact-email', 'test@example.com');
        await page.fill('#contact-message', 'Need identity and web design.');
        await page.getByRole('button', { name: /Send inquiry/i }).click();
        await page.waitForSelector('.form-status', { timeout: 5000 });
        const statusText = await page.textContent('.form-status');
        results.push({ check: 'contact-form-submit', pass: Boolean(statusText?.includes('Development preview')) });
      }

      // Visual diff if reference screenshot exists
      let diffPct = null;
      const refName = c.name === 'home' ? '-desktop-1440.png' : `${c.name}-desktop-1440.png`;
      const refPath = path.join(REF_DIR, refName);
      try {
        await fs.access(refPath);
        diffPct = await computeDiff(refPath, localShot, path.join(OUT_DIR, `diff-${c.name}.png`));
      } catch {}

      results.push({ route: c.route, overflow, diffPct });
    }

    // Check mobile viewport overflow on home/work/about/contact
    await page.setViewportSize({ width: 390, height: 844 });
    for (const r of ['/', '/work', '/about', '/contact']) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      results.push({ mobileRoute: r, overflow });
      await page.screenshot({ path: path.join(OUT_DIR, `mobile-${r === '/' ? 'home' : r.slice(1)}-390.png`) });
    }

    await browser.close();

    const report = {
      timestamp: new Date().toISOString(),
      consoleErrors,
      failedRequests,
      results,
    };
    await fs.mkdir(path.resolve('research/reports'), { recursive: true });
    await fs.writeFile(path.resolve('research/reports/verification-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
