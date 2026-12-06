import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function loadVariants(root, config) {
  const variants = Object.entries(config);
  for (const [slug, settings] of variants) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`cv.config.json: invalid CV slug "${slug}"`);
    }
    if (typeof settings?.enabled !== 'boolean') {
      throw new Error(`cv.config.json: ${slug}.enabled must be true or false`);
    }
  }

  const sources = await Promise.all(
    variants.map(async ([slug]) => [slug, await readJson(join(root, 'cv', `${slug}.json`))]),
  );
  const sourceBySlug = new Map(sources);

  return variants.map(([slug, { enabled, extends: baseSlug }]) => {
    const source = sourceBySlug.get(slug);
    const base = baseSlug === undefined ? {} : sourceBySlug.get(baseSlug);
    if (!base || baseSlug === slug) {
      throw new Error(`cv.config.json: ${slug}.extends must name another CV variant`);
    }
    if (baseSlug !== undefined && config[baseSlug].extends !== undefined) {
      throw new Error(`cv.config.json: ${slug}.extends must refer to a standalone CV variant`);
    }

    const cv = { ...base, ...source };
    if (typeof cv.pdf !== 'string' || !/^[^/\\]+\.pdf$/.test(cv.pdf)) {
      throw new Error(`cv/${slug}.json: pdf must be a local PDF filename`);
    }

    return { slug, enabled, cv };
  });
}

export async function loadCvSite(root) {
  const [config, template, experience, skillDescriptions] = await Promise.all([
    readJson(join(root, 'cv.config.json')),
    readFile(join(root, 'cv', 'template.html'), 'utf8'),
    readJson(join(root, 'cv', 'experience.json')),
    readJson(join(root, 'cv', 'skill-descriptions.json')),
  ]);
  const variants = await loadVariants(root, config);
  const home = variants.find(({ slug }) => slug === 'java');
  if (!home) {
    throw new Error('cv.config.json: the home page requires a java variant');
  }

  return {
    home,
    subpages: variants.filter(({ enabled }) => enabled),
    content: { template, experience, skillDescriptions },
  };
}
