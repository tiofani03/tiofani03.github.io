# Tio Fani · Portfolio

Astro builds this portfolio as a static site. The source is in `src/`. The root `index.html` and original assets are retained for the previous branch-based site during migration. Opening that file directly shows the old design.

## Local development

Use Node 24 LTS or a compatible newer runtime and npm.

```sh
npm ci --include=optional
npm run dev
```

Open the URL printed by Astro. The production build includes generated social cards, static HTML for all projects, a sitemap and the existing public pages.

```sh
npm run check
npm run build
npm run preview
```

## Editing

- `src/data/profile.json` holds the public profile, four experiences, résumé target and certificates.
- `src/data/projects.json` supplies archive entries. Keep the first four in the intended display order and give each project a unique slug. The first four use custom artwork in `src/components/Art.astro`. Set the external URL to null if no public destination exists.
- `src/data/work.ts` supplies engineering stories. Review the current role, dates, résumé link, wording about release responsibilities and cross-platform calling before publishing.
- `src/styles/site.css` and `src/styles/art.css` control responsive layouts and mockups. `src/scripts/site.ts` adds motion and navigation to ordinary links.
- The archive at `/work/` shows one cover per project in both Gallery and List views. Add artwork in `src/components/GalleryCover.astro`. Place the slug in both desktop `columns` and portrait `rows` in `src/scripts/gallery.ts`. Check the full layout with the Fit all projects button. The gallery also supports arrow keys, +/− for zoom and 0 to reset.
- Public paths for the CV, privacy, terms and Shorts Pipeline are preserved in `public/`. The old root copies are not part of the Astro build.
- [Artwork notes](ARTWORK.md) list original generated illustrations and reused assets.

## Regression tests

Run `npm run build` first. On macOS the tests use installed Chrome. Elsewhere install Chromium with `npx playwright install --with-deps chromium`. Run `npm test` to test the production build on port 4433. Screenshots go to `test-results/`. For an optional video run `npx playwright install ffmpeg` then `RECORD_DEMO=1 npx playwright test tests/demo.spec.ts`.

## GitHub Pages

Set the publishing source to GitHub Actions when ready to switch from the previous site. The workflow validates pull requests and deploys `dist/` on pushes to master or a manual run on master. Keep the previous production commit and source setting for rollback. No server runtime is required.
