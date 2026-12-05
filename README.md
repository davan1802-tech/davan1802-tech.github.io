# Dang Anh Van's CVs on GitHub Pages

The Java and Python/Fullstack CVs use one HTML template, shared screen and print styles, and the same Playwright build.

| URL | CV |
| --- | --- |
| `/` | Java, always published |
| `/java/` | Java, controlled by `java.enabled` |
| `/python/` | Python/Fullstack, controlled by `python.enabled` |

The root download remains `/Dang_Anh_Van_Java_Developer_CV.pdf`. Each subpage serves its own local PDF link. Python project claims that still need verification show a draft note in both HTML and PDF.

## Edit a CV

- Edit `cv/template.html` for the layout, contact details, certifications, or education.
- Edit `cv/experience.json` for shared roles, project descriptions, and accomplishments.
- Edit `cv/java.json` or `cv/python.json` for titles, summaries, skills, and project-specific changes. A project's `extraBullet.after` is the number of shared bullets to place before the extra bullet. Add a `draftNote` to that bullet while its claim is being verified.
- Edit `style.css` for shared web and print styling.

The Python CV targets a TypeScript/Python fullstack role. Verify the project-specific FastAPI/Pydantic usage in ZLP and Python reconciliation work in Digital Payment Gateway before applying. The seven years stated in the CV refers to overall software engineering experience.

## Build and preview

Use Node.js 20 or newer.

```sh
npm ci
npx playwright install chromium
npm run build
python3 -m http.server 8000 --directory _site
```

Open `http://localhost:8000/`, `/java/`, or `/python/`. The build regenerates `_site` from scratch, including selectable-text A4 PDFs. `npm run pdf` runs the same build. To use an installed Chrome, run `PLAYWRIGHT_CHANNEL=chrome npm run build`.

## Publish or turn off a CV

In `cv.config.json`, set the variant's `enabled` to `true` or `false`. Both start enabled. The GitHub Actions workflow builds and deploys `_site` on pushes to `main` and can also run manually. Use **GitHub Actions** as the Pages source.

After deployment, a disabled subpage and its PDF URL return 404. The root Java page and root PDF stay available. Files and history in the public Git repository remain accessible.
