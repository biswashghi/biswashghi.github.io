# Personal Site And Blog Publisher

This repo powers my personal website: portfolio, resume, writing archive, photo
notes, and a lightweight MDX publishing workflow backed by GitHub.

## Status

Active personal site deployed with GitHub Pages. The app is also a small content
management experiment: an admin UI can create MDX posts and upload assets by
committing directly to this repo through the GitHub Contents API.

## What It Does

- Portfolio homepage and project cards
- Resume and contact pages
- MDX blog with custom components for figures, callouts, and media
- Instagram photography and drawing collections
- Admin UI for publishing posts and uploads
- Explicit image optimization command for checked-in media
- GitHub Actions deployment to GitHub Pages

## Architecture

```mermaid
flowchart LR
    Visitor["Visitor browser"] --> SPA["React single-page app"]
    SPA --> Pages["Portfolio / Blog / Resume / Projects"]
    Admin["Admin UI"] --> GitHubAPI["GitHub Contents API"]
    GitHubAPI --> Repo["MDX posts + uploaded assets"]
    Repo --> Actions["GitHub Actions build"]
    Actions --> PagesDeploy["GitHub Pages"]
```

## Stack

- React 19 and React Router 7
- MDX for posts
- Webpack 5 build pipeline
- Sharp image optimization
- GitHub Actions and GitHub Pages
- GitHub Contents API for admin publishing

## Local Development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm start
```

Build production assets:

```bash
npm run build
```

Original image assets live under `src/assets/originals/`. The site serves generated
copies from `src/assets/images/` and `src/assets/uploads/`; do not hand-edit or
compress the originals.

`npm start` and `npm run build` regenerate the served image assets automatically. To run
only that generation step:

```bash
npm run optimize:images
```

GitHub Pages runs the same build flow, so new repository-backed uploads can be committed
as originals and still deploy as web-sized assets.

The build script also writes `dist/404.html` so GitHub Pages can serve deep
links for the single-page app.

## Editing Content

Blog posts live in:

```text
src/blog/posts/
```

Posts are MDX files with YAML frontmatter. Useful components include:

```mdx
<Figure src="/assets/uploads/my-photo.jpeg" alt="Description" caption="Caption" />
<Callout title="Note" variant="teal">Text here</Callout>
<video controls src="/assets/uploads/my-video.mp4" />
```

## Resume PDF

`src/data/resume/` and opted-in project entries in `src/data/projects.js` supply
both the website and the generated PDF. Run `npm run generate:resume-pdf` to
regenerate `public/resume.pdf`; this also runs before start and build.

The `/resume` page always shows the full data in the site's own styling; the
PDF is only offered as a download. The PDF uses a full-width experience section
with two-column skills and education/certification details, and fits a copy of
the data to one page by removing lower-priority content:

- Bullet `priority: 1` is protected, including against removal of its parent.
- Larger numbers are removed first (`4`, then `3`, then `2`). Plain strings
  default to `2`; ties are removed from the bottom of the document upward.
- An entry-level priority allows an old role to be removed as a whole.
- Removed content is logged. If protected content alone exceeds one page,
  the PDF keeps it across multiple pages and logs a warning.

Run `npm run test:pdf` (also part of `npm test`) to verify fitting,
priority protection, source-data isolation, and multi-page footer behavior.

## Admin Publishing

Open `/admin` on the deployed site. The admin UI uses a fine-grained GitHub PAT
held only for the current browser session to commit new posts and uploaded assets to `main`.
Because this is a static GitHub Pages site, use a token scoped only to this repository and
clear it when finished.

Required token permission:

```text
Repository contents: Read and write
```

Publishing flow:

1. Draft post or upload asset in the admin UI.
2. Admin UI commits to the repo through GitHub.
3. GitHub Actions builds the site.
4. GitHub Pages serves the updated static bundle.

## Deployment

1. Push to `main`.
2. GitHub Actions runs `.github/workflows/pages.yml`.
3. The generated `dist/` output is deployed to GitHub Pages.

## Design Notes

The site is intentionally simple: static hosting for public pages, MDX for
portable writing, and GitHub as the content backend. The admin UI is not a full
CMS; it is a focused workflow for editing a personal site without introducing a
database or separate service.

## License

MIT

### Instagram photography

The homepage rotates through the newest 30 photographs from @photos.by.biswash.
The feed finishes the last post if the cutoff falls inside a carousel.
The /photos gallery groups photos by post, preserving Instagram order.
Tap a thumbnail or swipe a gallery tile to browse its carousel. Swipe in the viewer or on the
homepage to browse the whole feed. Arrows jump to the cover of the next
or previous post. Videos are skipped. Each photo has its own link, such as
/photos/DhpOdiJO3Pg, which opens it in the gallery and shows it as the link
preview. Once a photo leaves the newest 30, its link opens the gallery instead.
No images are stored
in the repository or downloaded by the build.

Pages refreshes the feed on every main deploy, manual run and every six hours.
Only the feed step receives the INSTAGRAM_ACCESS_TOKEN repository secret.
It uses Meta Unified Login (graph.facebook.com) with instagram_basic for
profile and media read access. A non-expiring system-user token needs no
scheduled exchange. If revoked, reauthorize the same account in Meta, update
the Actions secret and rerun Pages. A failed scheduled sync keeps the last
deployment in place. Broken images drop out and the profile link remains.

To refresh a local build, run npm run build and then node scripts/instagram.cjs
with INSTAGRAM_ACCESS_TOKEN supplied through the process environment.
Only public CDN URLs, post links and caption snippets go into dist/assets/instagram.json.
Local refreshes also write those links to the ignored src/assets/instagram.json
so the preview survives rebuilds. Do not commit generated links or credentials.
