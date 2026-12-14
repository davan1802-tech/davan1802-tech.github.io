function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return text.replace(/[&<>"]/g, (character) => entities[character]);
}

function renderSkills(groups, skillDescriptions) {
  return groups
    .map(({ label, items }, groupIndex) => {
      const tags = items.map((item, itemIndex) => {
        const tagLabel = escapeHtml(item);
        const description = skillDescriptions[item];
        if (typeof description !== 'string' || !description.trim()) {
          return `<li>${tagLabel}</li>`;
        }

        const id = `skill-description-${groupIndex}-${itemIndex}`;
        const tooltip = `<span class="skill-tooltip" id="${id}" role="tooltip">${escapeHtml(description)}</span>`;
        return `<li class="skill-tag" tabindex="0" aria-describedby="${id}">${tagLabel}${tooltip}</li>`;
      });

      return `
    <div class="skills-group">
      <div class="skills-group-label">${escapeHtml(label)}</div>
      <ul class="skill-tag-list">
        ${tags.join('\n')}
      </ul>
    </div>`;
    })
    .join('\n');
}

function renderProject(project, overrides = {}) {
  const { name, date, description, bullets } = project;
  const { stack = project.stack, extraBullet } = overrides;
  const entries = bullets.map((text) => ({ text }));
  if (extraBullet) {
    entries.splice(extraBullet.after, 0, extraBullet);
  }
  const list = entries.map((entry) => {
    const note = entry.draftNote
      ? ` <strong class="draft-note">${escapeHtml(entry.draftNote)}</strong>`
      : '';
    return `<li>${escapeHtml(entry.text)}${note}</li>`;
  });
  const nameMarkup = `<div class="project-name">${escapeHtml(name)}</div>`;
  const heading = date
    ? `<div class="exp-header">${nameMarkup}<div class="exp-date">${escapeHtml(date)}</div></div>`
    : nameMarkup;
  return `
    <div class="project-block">
      ${heading}
      <div class="project-desc">${escapeHtml(description)}</div>
      <div class="project-tech"><span>Stack:</span> ${escapeHtml(stack)}</div>
      <ul class="bullet-list">
        ${list.join('\n')}
      </ul>
    </div>`;
}

function renderExperience(jobs, cv) {
  const {
    projects: overrides = {},
    leadingProjects = {},
    roleOverrides = {},
    standaloneProjects = [],
  } = cv;
  const renderedJobs = jobs
    .map(({ id, role, date, company, projects }) => {
      const jobProjects = [...(leadingProjects[id] ?? []), ...projects];
      const renderedProjects = jobProjects.map((project) =>
        renderProject(project, overrides[project.id]),
      );

      return `
    <div class="exp-block">
      <div class="exp-header">
        <div class="exp-role">${escapeHtml(roleOverrides[id] ?? role)}</div>
        <div class="exp-date">${escapeHtml(date)}</div>
      </div>
      <div class="exp-company">${escapeHtml(company)}</div>
      ${renderedProjects.join('\n')}
    </div>`;
    })
    .join('\n');

  return (
    renderedJobs +
    standaloneProjects.map((project) => renderProject(project, overrides[project.id])).join('')
  );
}

export function renderCv({ template, experience, skillDescriptions }, cv, stylesheetPath) {
  const summary = escapeHtml(cv.summary)
    .replaceAll('&lt;strong&gt;', '<strong>')
    .replaceAll('&lt;/strong&gt;', '</strong>');
  const fields = {
    title: escapeHtml(cv.pdf.slice(0, -4)),
    pdf: escapeHtml(cv.pdf),
    pdfUrl: encodeURIComponent(cv.pdf),
    css: stylesheetPath,
    bodyClass: cv.compactPrint ? 'compact-print' : '',
    headline: cv.headline.map(escapeHtml).join('<br/>'),
    summary,
    skills: renderSkills(cv.skills, skillDescriptions),
    experience: renderExperience(experience, cv),
    educationDate: escapeHtml(cv.educationDate ?? '2019 – 2022'),
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key]);
}
