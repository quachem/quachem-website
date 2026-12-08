# Quachem Workbench website

This repository contains the source of quachem.org, the website of [Quachem Workbench](https://github.com/quachem/quachem-workbench), an open quantum-chemistry workbench for GPUs. The site consists of the landing page (`src/pages/index.astro`), the roadmap page (`src/pages/roadmap.astro`), the validation page (`src/pages/validation.astro`), the chemistry check page (`src/pages/check.astro`) and the docs (`src/content/docs/docs`), which hold the guides for researchers and the pages for developers. The site is built with Astro 7.4.11 and Starlight 0.42.11.

The workbench itself, its specification, its decision record and its issue forms are in [quachem/quachem-workbench](https://github.com/quachem/quachem-workbench). The website moved out of that repository on 27 November 2026, with its history, so that the site deploys separately from the app and Cloudflare Pages needs access to this repository only.

## Work on it

- Install the packages with `npm ci` (Node 22.23.4 or later; `.node-version` asks for Node 24).
- Preview the site with `npm run dev` and open the address it prints.
- Build it with `npm run build`, which writes the site to `dist/`. The build needs network access, because it first downloads the chemistry checks list (see below).
- Run the tests with `npm test` (Node's built-in test runner, `tests/*.test.mjs`). They cover the checks list parser and the check form's validation, issue text and request handler.
- Check the built site with `npm run check-links`, which checks every internal link, asset reference and `#fragment`, and each page's language, title, ids and image `alt` attributes.
- Check the docs against the app with `npm run check-docs`, which downloads the app's CLI reference at `APP_REF` and reports each `qcw` command or option in the pages that the reference does not list, each page that names a version other than the app's, and each link into the app's files that names another ref (see below).
- Continuous integration (`.github/workflows/site.yml`) runs the tests and the build, checks that the committed chemistry checks data and docs page match the generated ones, and runs the link check and the docs check, on pull requests and on pushes to `main`.

## The app release the site describes

- The constant `APP_REF` in `scripts/app-ref.mjs` names the release of the workbench repository that the docs describe, as a tag such as `v0.2.0`, or as a commit SHA between releases. Both scripts below read it.
- `npm run check-docs` (`scripts/check-docs.mjs`) downloads `docs/cli-reference.json` and `src/qchem_workbench/__init__.py` from the workbench repository at `APP_REF`. It reads every page under `src/content`, `src/pages`, `src/components` and `src/layouts`, and reports with file and line each `qcw` command or option in a fenced code block, a backtick code span or a `<code>` element that the reference does not list, and each app version a page names that differs from the app's `__version__`. The roadmap's planned `1.0.0` is allowed. Every link to a file or folder in the workbench repository must name `APP_REF`, so its line numbers match the release the site describes, and a link without a line anchor may name `main` instead. The script downloads each linked file at `APP_REF` and reports a file that is not there or a line anchor past its end. Continuous integration runs the check.
- The workbench repository keeps `docs/cli-reference.json` current with a test, so a CLI change reaches the check after the next `APP_REF` update.
- `RELEASING.md` in the workbench repository lists the step that sets `APP_REF` to each new release tag.

## The chemistry checks

- The checks list is `docs/chemist-review.md` in the workbench repository. `scripts/make-chemistry-review.mjs` downloads it at `APP_REF`, parses it with `scripts/chemistry-packet.mjs`, which stops the build on any item that departs from the list's format, and writes two files: `src/data/chemistry-checks.json` and the docs page `src/content/docs/docs/chemistry-review.md`.
- The page `/check/` (`src/pages/check.astro` and `src/components/ChemistryChecks.astro`) shows the checks from the JSON file, priority checks first, with a "Check this" button on each line. A chemist chooses it to add that check to the form at the bottom of the page, then answers one or several checks and gives their name, which is required, and optionally a department or institution. Without JavaScript, the page shows each button as a link to the GitHub issue form prefilled for that check.
- The docs page `/docs/chemistry-review/` lists the same checks in one table per group, with each check's current value and who has checked it, and links to `/check/`.
- The page's script posts the form to the Cloudflare Pages Function `functions/api/chemistry-check.js`, which validates the checks against the JSON file, verifies the Cloudflare Turnstile token and opens one GitHub issue labelled "chemistry review" in the workbench repository, laid out like the issue form. The logic is in `src/review/chemistry-check.mjs`, which the tests cover. The form asks for no email address, and the function puts only the answers, the name and the department or institution in the issue.
- To show a newer list, set `APP_REF` to the new commit or tag, run `npm run chemistry-review`, and commit the constant, the JSON file and the docs page together. Continuous integration fails when a committed file differs from the generated one.
- To build from a list that is not merged yet, set `PACKET_FILE` to its path, for example `PACKET_FILE=../quachem-workbench/docs/chemist-review.md npm run build`.
- To try the form with its function locally, build the site and run `npx wrangler pages dev dist` (wrangler is not a dependency of the site; npx downloads it). Put the secrets in a `.dev.vars` file, which Git ignores: `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` (Cloudflare's test secret that always passes) and a `GITHUB_ISSUES_TOKEN` for a test repository or the real one. `npm run preview` serves the page without the function, so sending fails with the error message and the email fallback.

## Hosting on Cloudflare Pages

- Framework preset: Astro (or None).
- Root directory: `/` (the repository root).
- Build command: `npm ci && npm run build`
- Build output directory: `dist`
- Production branch: `main`. Cloudflare Pages builds a preview address for every pull request.
- Node version: the build reads `.node-version` (24). If the build image ignores it, set the environment variable `NODE_VERSION` to `24`.
- Cloudflare Pages builds the Pages Function in `functions/` with the site. The function needs two encrypted environment variables in the Pages project (Settings > Variables and Secrets, for Production and Preview): `TURNSTILE_SECRET_KEY`, the secret of the Turnstile widget, and `GITHUB_ISSUES_TOKEN`, a fine-grained GitHub token limited to `quachem/quachem-workbench` with Issues read and write permission. The token's owner needs write access to the repository, because GitHub drops the label of an issue that a token without it creates.
- The Turnstile site key is the constant `TURNSTILE_SITE_KEY` in `src/review/turnstile.mjs`. It holds Cloudflare's test key until the real widget's key replaces it.
- Cloudflare Web Analytics counts visits without cookies, so the site needs no cookie banner. The only personal data the site collects is what a chemist types into the check form, which the function posts as a public GitHub issue.
- `public/_redirects` sends the old `/guides/` addresses to `/docs/`.

## Content

- The landing page's sections are laid out as described in the [website design](https://github.com/quachem/quachem-workbench/blob/main/docs/superpowers/specs/2026-11-27-website-design.md) in the workbench repository.
- The guides are written from the app's current behaviour and the [recorded walkthroughs](https://github.com/quachem/quachem-workbench/tree/main/docs/walkthroughs) in the workbench repository.
- The screenshots in `src/assets/screens` were taken on 28 November 2026 from the demo service (`qcw start --demo`) with the `stub` target, which returns placeholder results without running a calculation. They were taken in the dark theme at 1440 pixels wide and cropped below the app's header, which still shows the working name. `methods-paragraph-recorded.png` is cropped from walkthrough 6's screenshot of a real r2SCAN-3c run of water on the CPU.
- Every timing on the site names its source in the workbench repository's [docs/walkthroughs](https://github.com/quachem/quachem-workbench/tree/main/docs/walkthroughs) or [docs/evidence](https://github.com/quachem/quachem-workbench/tree/main/docs/evidence).
- The script `src/scripts/mesh.ts` draws the particle mesh with WebGL, or on a 2D canvas when WebGL is unavailable. If the visitor's system asks for reduced motion, the script draws one still frame, and it stops animating while the mesh is off-screen or the tab is hidden.
- The licences of the site's build packages are recorded in the [Website dependencies](https://github.com/quachem/quachem-workbench/blob/main/docs/decisions.md#website-dependencies) entry of the workbench's decision record.

## Licence

- The site's source and content are licensed under the Apache License 2.0, the same licence as the workbench (`LICENSE`).
- The fonts in `public/fonts` are the workbench app's unmodified Inter 4.1 and JetBrains Mono 2.304 files. They are licensed under the SIL Open Font License 1.1, whose texts are kept beside them (`public/fonts/inter-4.1-OFL.txt` and `public/fonts/jetbrains-mono-2.304-OFL.txt`), and the Apache licence does not cover them.
- The Quacken logo (`public/quacken.svg`, `src/assets/quacken.svg`) is the project lead's own work, as the workbench's [branding notes](https://github.com/quachem/quachem-workbench/blob/main/docs/branding/README.md) explain.
