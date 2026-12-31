# portfolio

Personal portfolio of Ferdy Febrian Iskandar: operations, supply chain and data projects.

Plain static site, no build step. The page uses no libraries; the 3D mode uses Three.js. Deployed on Cloudflare Pages straight from this repo, so everything sits flat at the root.

## Files

- `index.html`: home page. The project rack is rendered in the browser from `projects.json`; everything else is static HTML.
- `project.html`: one template for every project page. It reads `?p=<slug>` and renders the project as a warehouse document (stock count sheet, purchase order, picking list, delivery note or goods receipt). An unknown slug shows a "not found in this rack" page.
- `wms.html`: case study "Five files. Now one WMS." with the 2:23 walkthrough video (three problems, one WMS) and real screens.
- `projects.json`: the single source of truth for all projects. The field reference is in the comment at the top of the script in `project.html`.
- `mode.js`: the Page / 3D town switch in the nav. `/` opens the page, `/#town` opens the town, `/#town-shop` opens it at one building.
- `town.html` with `town/world.js` (the 3D scene, Three.js from jsDelivr) and `town/app.js` (cards, labels, controls): the 3D mode. It reads `projects.json`, `certificates.json` and `index.html` (store count, writing, about), so an edit there shows up in the town too, and a new project appears by itself. Give it its own building in `BUILDING` (app.js) and `BUILD` (world.js); without one it gets a plain shed, two at most, and after that it is in the All stops list only.
- `site.css`: all styles. One safety orange, white, ink and two greys.
- `site.js`: the MOTION and SOUND switches, page transitions, barcodes, count-up, the rack and its filters, nav.
- `viz.js`: every canvas: the animated sketch on each card and project page, the hero racking and conveyor, the floor grid, the footer belt.
- `sound.js`: sound synthesised with the Web Audio API, off by default: UI sounds (scanner beep, rubber stamp, switch clack, forklift beeper), hover taps, and ambient sound tied to the animations (conveyor bed, hoist motor, winch, latch, carton thump, floor cartons).
- `certificates.json`: every certificate on the site, shown as QC tags on the home page and on the linked project page.
- `404.html`: served by Cloudflare Pages for any unknown address.
- `functions/_middleware.js` with `_routes.json`: a Cloudflare Pages Function that writes each project's own title and preview image into `/project` pages for link previews, and builds `/sitemap.xml` from `projects.json`.
- `robots.txt`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-card.png` and `og/<slug>.png` (link preview images).
- `tools/og.mjs`: regenerates the preview images and icons with Playwright (`node tools/og.mjs og`).
- Media: `poster-ct.jpg`, `hero-poster-ct.jpg`, `hero-loop-ct.mp4` and `ct-walkthrough.mp4` (Control Tower walkthrough, 19 Dec 2026). The older WMS videos, posters and `r1.jpg` to `r9.jpg` were removed on the same day.

## Adding a project

Add an entry to the `projects` array in `projects.json`. The order of the array is the order on the site and the prev/next order. Pick a `doc` (which form the page looks like) and a `visual` (which sketch animates on the card); for a screenshot instead of a sketch use `"visual": "image"` with an `"image"` filename at the root. Filter chips and counts are computed from the data; a new `rack` key only needs a label in `racks`.


Certificates: add an entry to `certificates.json`; see ADD-A-PROJECT.md.
