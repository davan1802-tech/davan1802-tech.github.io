# Dang Anh Van's CVs on GitHub Pages

The Java, Java Application Support, and Python/Fullstack CVs use one HTML template, shared screen and print styles, and the same Playwright build.

| URL              | CV                                                             |
| ---------------- | -------------------------------------------------------------- |
| `/`              | Java, always published                                         |
| `/java/`         | Java, controlled by `java.enabled`                             |
| `/java-support/` | Java Application Support, controlled by `java-support.enabled` |
| `/python/`       | Python/Fullstack, controlled by `python.enabled`               |

The root download remains `/Dang_Anh_Van_Java_Developer_CV.pdf`. Each subpage serves its own local PDF link. Python project claims that still need verification show a draft note in both HTML and PDF.

## Edit a CV

- Edit `cv/template.html` for the layout, contact details, certifications, or education.
- Edit `cv/experience.json` for shared roles, project descriptions, and accomplishments. Job IDs key variant-specific role overrides and additional projects.
- Edit `cv/java.json` or `cv/python.json` for titles, summaries, skills, and project-specific changes. A project's `extraBullet.after` is the number of shared bullets to place before the extra bullet. Add a `draftNote` to that bullet while its claim is being verified.
- Edit `cv/java-support.json` for the support CV's PDF name and projects shown first under a job ID.
- Edit `cv/skill-descriptions.json` for the short explanations shown on the web CV's skill tags.
- Edit `style.css` for shared web and print styling.

The Python CV targets a TypeScript/Python fullstack role. Verify the Python reconciliation work in Digital Payment Gateway before applying. The seven years stated in the CV refers to overall software engineering experience.

## Build and preview

Use Node.js 20.19+ on the 20.x line, 22.13+ on the 22.x line, or 24+.

```sh
npm ci
npx playwright install chromium
npm run build
python3 -m http.server 8000 --directory _site
```

Open `http://localhost:8000/`, `/java/`, `/java-support/`, or `/python/`. The build regenerates `_site` from scratch, including selectable-text A4 PDFs. `npm run pdf` runs the same build. To use an installed Chrome, run `PLAYWRIGHT_CHANNEL=chrome npm run build`.

## Build code conventions

- `scripts/load-cv-site.mjs` reads CV data and resolves variant settings.
- `scripts/render-cv.mjs` turns CV data into HTML without reading files or launching a browser.
- `scripts/generate-pdf.mjs` writes the site output and manages the Playwright browser.

Use ES modules, two-space indentation, single-quoted JavaScript strings, and descriptive camelCase names.

Run `npm run check` to run ESLint and check Prettier formatting. Run `npm run format` to apply formatting to source files. The generated site is excluded from formatting.

## Publish or turn off a CV

In `cv.config.json`, set the variant's `enabled` to `true` or `false`. All variants start enabled. The GitHub Actions workflow builds and deploys `_site` on pushes to `main` and can also run manually. Use **GitHub Actions** as the Pages source.

After deployment, a disabled subpage and its PDF URL return 404. The root Java page and root PDF stay available. Files and history in the public Git repository remain accessible.

To add a subpage, register its slug in `cv.config.json` and create `cv/<slug>.json`. Set `extends` in the config to reuse the top-level fields from a standalone variant's JSON, then put any replacement fields in the new file. Give the new variant its own PDF filename.
