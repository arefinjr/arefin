# Ankon — Mechanical Engineering Portfolio

A complete static portfolio for Sheikh Al Arefin Ankon, featuring the supplied engineering projects and photographs. No framework, build process, database, or package installation is required.

## Open the website

Extract the ZIP archive. Open **index.html** in a modern web browser, or preview the site through a local web server (recommended):

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Run this command from the extracted website folder, then go to **http://127.0.0.1:4173/**. On Windows, `py -m http.server 4173 --bind 127.0.0.1` also works.

The website is functional offline. Google Fonts may load when internet access is available; equivalent system font fallbacks are provided.

## What's included

- **index.html** — Introduction, five filterable projects, expertise, biography, applied research, approach, credentials and contact.
- **projects/** — Five standalone, fully linked engineering case studies.
- **css/styles.css** — Shared responsive styling, accessibility, print and image viewer styles.
- **js/script.js** — Responsive navigation, active-section tracking, project filters, keyboard-friendly image viewer and footer year.
- **documents/** — Downloadable resume PDF, linked from About Me.
- **images/** — Supplied project photography, CAD views, portrait, favicon, and optimized WebP display images. Full-image links are retained; large JPEG photographs have been resized to a maximum 2,200-pixel edge to reduce transfer size, with original technical PNG diagrams preserved. The original upload remains unchanged.
- **about.html, projects.html, skills.html** — Legacy URLs redirect to the relevant homepage sections.
- **tests/** — Reproducible, dependency-free link/markup checks and JavaScript logic smoke tests.
- **CHANGELOG.md** — Fixes, verification results and remaining testing limitations.

## Publish on GitHub Pages

Copy the website's contents (not the enclosing ZIP) into the intended GitHub repository. In **Settings → Pages**, deploy from the desired branch and the root folder. The archive includes `.nojekyll` and subpath-safe relative asset links.

The source's existing canonical and social-sharing metadata points to:
`https://arefinsheikh123.github.io/My-Portfolio/`

If deploying to a different hostname or repository, update the canonical, Open Graph URL, and Open Graph image values before publishing. The current files have not been published or pushed to a remote repository.

## Contact and content

The original email, telephone, LinkedIn and GitHub links are retained. They have not been externally verified. The Resume button in About Me downloads the supplied PDF directly. Replace the PDF in the documents folder with an updated resume when necessary. There is deliberately no fake form submission: add a real backend if a contact form is needed.

All project roles, achievements, specifications and imagery are supplied portfolio content. Review these for accuracy and publication permission before publishing.

## Verification

From the website root:

```bash
python tests/check_site.py
node --check js/script.js
node tests/check_interactions.cjs
```

The interaction tests use small DOM fixtures to test JavaScript logic. They are not an end-to-end browser or visual rendering test. A full browser viewport review should still be performed before public deployment.
