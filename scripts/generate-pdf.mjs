import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';

import { chromium } from 'playwright';

import { loadCvSite } from './load-cv-site.mjs';
import { renderCv } from './render-cv.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '_site');

async function renderPdf(page, index, path) {
  await page.goto(pathToFileURL(index).href, { waitUntil: 'load' });
  await page.waitForSelector('.page', { state: 'visible' });
  await page.evaluate(() => globalThis.document.fonts.ready);
  await page.pdf({ path, format: 'A4', printBackground: true, preferCSSPageSize: true });
}

const { home, subpages, content } = await loadCvSite(root);
const browser = await chromium.launch({
  headless: true,
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
});

try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });

  await rm(output, { recursive: true, force: true });
  await mkdir(output);
  await copyFile(join(root, 'style.css'), join(output, 'style.css'));

  const homeIndex = join(output, 'index.html');
  const homePdf = join(output, home.cv.pdf);
  await writeFile(homeIndex, renderCv(content, home.cv, 'style.css'));
  await renderPdf(page, homeIndex, homePdf);

  for (const { slug, cv } of subpages) {
    const directory = join(output, slug);
    const index = join(directory, 'index.html');
    const pdf = join(directory, cv.pdf);
    await mkdir(directory);
    await writeFile(index, renderCv(content, cv, '../style.css'));

    if (slug === home.slug) {
      await copyFile(homePdf, pdf);
    } else {
      await renderPdf(page, index, pdf);
    }
  }
} finally {
  await browser.close();
}
