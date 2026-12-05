import { chromium } from 'playwright';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '_site');
const slugs = ['java', 'python'];

async function readJson(path) {
  return JSON.parse(await readFile(join(root, path), 'utf8'));
}

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return text.replace(/[&<>"]/g, character => entities[character]);
}

function renderSkills(groups) {
  return groups.map(({ label, items }) => `
    <div class="skills-group">
      <div class="skills-group-label">${escapeHtml(label)}</div>
      <ul class="skill-tag-list">
        ${items.map(item => `<li>${escapeHtml(item)}</li>`).join('\n')}
      </ul>
    </div>`).join('\n');
}

function renderProject(project, overrides = {}) {
  const { name, description, bullets } = project;
  const { stack = project.stack, extraBullet } = overrides;
  const entries = bullets.map(text => ({ text }));
  if (extraBullet) entries.splice(extraBullet.after, 0, extraBullet);
  const list = entries.map(entry => {
    const note = entry.draftNote ? ` <strong class="draft-note">${escapeHtml(entry.draftNote)}</strong>` : '';
    return `<li>${escapeHtml(entry.text)}${note}</li>`;
  });
  return `
    <div class="project-block">
      <div class="project-name">${escapeHtml(name)}</div>
      <div class="project-desc">${escapeHtml(description)}</div>
      <div class="project-tech"><span>Stack:</span> ${escapeHtml(stack)}</div>
      <ul class="bullet-list">
        ${list.join('\n')}
      </ul>
    </div>`;
}

function renderExperience(jobs, overrides) {
  return jobs.map(({ role, date, company, projects }) => `
    <div class="exp-block">
      <div class="exp-header">
        <div class="exp-role">${escapeHtml(role)}</div>
        <div class="exp-date">${escapeHtml(date)}</div>
      </div>
      <div class="exp-company">${escapeHtml(company)}</div>
      ${projects.map(project => renderProject(project, overrides[project.id])).join('\n')}
    </div>`).join('\n');
}

async function writePage(directory, cv, css) {
  const fields = {
    title: escapeHtml(cv.pdf.slice(0, -4)),
    pdf: escapeHtml(cv.pdf),
    css,
    headline: cv.headline.map(escapeHtml).join('<br/>'),
    summary: escapeHtml(cv.summary).replaceAll('&lt;strong&gt;', '<strong>').replaceAll('&lt;/strong&gt;', '</strong>'),
    skills: renderSkills(cv.skills),
    experience: renderExperience(experience, cv.projects),
  };
  await mkdir(directory, { recursive: true });
  const index = join(directory, 'index.html');
  await writeFile(index, template.replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key]));
  return index;
}

async function renderPdf(page, index, path) {
  await page.goto(pathToFileURL(index).href, { waitUntil: 'load' });
  await page.waitForSelector('.page', { state: 'visible' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path, format: 'A4', printBackground: true, preferCSSPageSize: true });
}

const [config, template, experience, java, python] = await Promise.all([
  readJson('cv.config.json'),
  readFile(join(root, 'cv/template.html'), 'utf8'),
  readJson('cv/experience.json'),
  readJson('cv/java.json'),
  readJson('cv/python.json'),
]);
for (const slug of slugs) {
  if (typeof config[slug]?.enabled !== 'boolean') {
    throw new Error(`cv.config.json: ${slug}.enabled must be true or false`);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output);
await copyFile(join(root, 'style.css'), join(output, 'style.css'));

const browser = await chromium.launch({
  headless: true,
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
});
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });

  const home = await writePage(output, java, 'style.css');
  const javaPdf = join(output, java.pdf);
  await renderPdf(page, home, javaPdf);
  if (config.java.enabled) {
    const directory = join(output, 'java');
    await writePage(directory, java, '../style.css');
    await copyFile(javaPdf, join(directory, java.pdf));
  }
  if (config.python.enabled) {
    const directory = join(output, 'python');
    const index = await writePage(directory, python, '../style.css');
    await renderPdf(page, index, join(directory, python.pdf));
  }
} finally {
  await browser.close();
}
