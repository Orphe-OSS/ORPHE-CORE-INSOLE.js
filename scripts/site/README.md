# SDK site authoring

The public pages are plain HTML/CSS/JS. Node is used only by authors and CI; visitors do not run a build.

- Edit `site-content/*.mjs` (home, start, develop, workshop, research). Each is a self-contained module with Japanese/English pairs.
- Run `npm run build:site`. Preview every changed page and its `/en/` equivalent. A module `<id>.mjs` with `id: <id>`, `path: <id>/` is discovered automatically; home maps to the root. Footer fallback links and the Pages packaging follow this list. Do not edit those generated HTML files.
- The existing `sample-data/index.html` remains the source for its dataset viewer and translation dictionary. `scripts/site/sample-page.mjs` retains its previous translator; the main generator adds the shared shell.
- Run `npm run check:site` to detect stale output without writing. Run `node --experimental-strip-types --no-warnings=ExperimentalWarning --test tests/landing-*.test.ts tests/site-*.test.ts tests/sample-data.test.ts` for site checks.
- With the render bridge: POST `/run` with `root: "sdk-site"`, `url: "start/index.html"`, and screenshot steps. Preview at 1440×900, 1024×768 and 390×844, in both languages.
- `?lang=en` / `?lang=ja` redirects to the matching static page, retaining other query parameters and the hash. A saved choice never overrides a language-specific URL.
- Links in content start at the SDK site root, without a leading slash. The generator localizes page paths and computes relative paths for shared assets. The examples site keeps `/ORPHE-CORE-INSOLE.js-EXAMPLE/…` paths.
- Missing registered guide modules produce an honest placeholder and doors. Invalid modules fail the build.

## Additive block options (wave 2)

- `section.nav: t(ja,en)` supplies a short plain-text TOC label; it falls back to the section title. Validation allows at most 10 Japanese characters and 24 English characters.
- `{type:'details', summary:t(ja,en), blocks:[...]}` holds optional reference content. Native disclosure works without JavaScript. Anchor navigation opens enclosing details; print opens all details and restores them afterwards.
- Figures accept `variant:'light'` for a framed white-background photograph. It works on figure blocks and nested card/step figures.
- `{type:'custom',id:'start-sensor-check'}` is the only non-home custom block. It is explicitly allowed on Start, uses the pinned SDK loaded there, and displays only received acceleration/euler data. Do not infer step count or hardware validation from it.
- Tables include explicit table/row/cell roles and header labels, becoming stacked rows below 720px. The source nesting validator runs before browser parsing can repair malformed markup.
- `404.html` is generated with project-absolute URLs so unknown nested URLs still reach the three doors.

## Build-time examples catalog

`scripts/site/examples.json` is a portable subset of the reference examples catalog. The generator reads it at build time. Refresh from an examples checkout with:

```
node scripts/site/sync-examples.mjs /path/to/ORPHE-CORE-INSOLE.js-EXAMPLE
npm run build:site
```

Titles and destinations are copied from `catalog.json`; local PNG/SVG thumbnails are copied byte-for-byte from `_thumbnails/`. The snapshot makes normal CI independent of a sibling checkout. Refreshing is an explicit author operation so a sibling change cannot silently invalidate this build.

## Validation

The generator rejects unknown block types; missing or empty ja/en translations; invalid page/section shape; invalid IDs, duplicate content/output IDs; invalid card counts and code languages; inconsistent table columns; unsafe URLs; disallowed inline markup; unsafe inline SVG; multiple/missing h1; missing image alt attributes; missing noindex; missing local files; and broken same-page or cross-page anchors.

Inline HTML accepts only `br`, `code`, `strong`, `em`, `kbd`, and `a href="…"`. Everything else is escaped as text or rejected. Code snippets are always escaped. SVG title/gradient IDs are namespaced per rendered figure. Every authored page needs an incoming non-language link; footer navigation provides one.

Explicit pipeline products may be absent in a source checkout: `api_doc/index.html` and the verified exact targets in `scripts/site/api-links.json` (TypeDoc) and each trial's exact `poster.jpg`, `video.mp4`, `data.json` path from `sample-data/trials.json`. These are not a generic missing-file bypass. Own-origin absolute SDK links are checked like relative links. When API output exists, the validator checks real IDs; Pages CI checks again after TypeDoc. In a source-only checkout the sample page shows an honest empty state, disables unavailable viewer controls, and does not request absent media. Pages CI fetches/checksums/builds the existing release dataset, then regenerates the HTML with media enabled. Actual dataset playback still needs verification with those files.

## Events and local state

| Interaction | Event | Properties |
| --- | --- | --- |
| Header, hero, card or footer door | shared kit automatic door event | `data-door="start / play / develop"`; site.js does not call track |
| Outbound links (different origin) | shared kit automatic outbound event | site.js does not call track |
| Local CTA / same-origin example link | fixed `data-event` (e.g. `home-examples`, `example-open`, `run-sample`, `link`) | `{ page }` |
| Copy (including selection fallback) | `code-copy` | `{ page }`, once per click |
| Checklist | `checklist` | fixed `{ item, checked }` |
| Device/recipe tab | `tab` | fixed `{ tab }`, once per click or activation key |
| Table of contents | `toc` | `{ page }` |
| Feedback | kit dialog / normal GitHub issue fallback | no parallel feedback telemetry |

No input text, sensor names, addresses, device IDs, query strings, or displayed live sensor values are sent by `site.js`. Checklist booleans and explicit language choice are local only; no cookies. Calls are guarded and caught. Analytics and feedback come from the SDK's own site module (`src/toolkit/site/`, documented in `docs/site-features.md`): every page loads the standalone bundle `dist/browser/orphe-core-insole-site.min.js`, which the Pages workflow builds from the same commit and copies into the site (it is not committed, and no CDN tag is involved). The module is active only on the official site; elsewhere (a fork, a local preview) it sends nothing and the feedback link stays an ordinary GitHub issue link. Event names outside its fixed list (`EVENT_NAMES` in `src/toolkit/site/constants.ts`) are counted as `custom`, and string properties are dropped; `tests/landing-i18n.test.ts` checks that every `data-event` label on the pages is in that list. The Start page's connection check loads `dist/browser/orphe-core-insole.js` the same way.

Hero screenshots rotate at six-second intervals; focus, a pause control, hidden tabs and reduced-motion settings stop rotation. A static, dimensioned UDON screenshot is always first. Remaining real repository gameplay screenshots (SUPER VIRTUAL HURDLE and Super Ping Pong) load on demand. Their 960px JPEGs were resized from the reference PNGs with sips (quality 78). The refresh script preserves these curated derivatives; refresh them deliberately if their source screenshots change.

## Old page coverage

| Old section | New home |
| --- | --- |
| Hero and key facts | Home hero, three doors, `#about` |
| About / shared API / reconnect / compatibility | Home `#about`; Build concepts and recipes |
| Product specs, mounting, stores and kit | Home `#product`, expanded specification details; Start fitting/care |
| Data, CORE and INSOLE fields, coordinates, common lifecycle/recording | Home `#data`; Build modes, units, coordinates and recipes |
| Sample data and four featured trials | Home `#sample-data`; complete existing `/sample-data/` viewer |
| Quick start, all six modes, CORE gait example, toolkit | Home `#quick-start`; Build Hello sensor and recipes |
| All 16 featured examples and API/gallery links | Home `#examples` (three screenshots plus all descriptions in details); Play destination |
| Migration lead, six-row mapping, old SDK links | Home `#migration` retained in full; Build migration also available |
| Sports/research/safety/device-tool use cases | Home `#workshop` |
| Beta/browser notice | Home `#terms`; browser capability note on each new page |
| Non-commercial/commercial/version/copyright policy | Home `#terms`, LICENSE link and shared footer |

## Factual sources and deliberate differences

- Hardware specs, product links, all old data/mode descriptions, usage policy and migration coverage were retained from this worktree's original `index.html`.
- README and SDK source/tests supply the unified class API. The exact home quick-start code is executed against CORE and INSOLE test devices in both languages by `landing-quick-start.test.ts`.
- Version is `package.json` (0.6.0). Snippets pin the CDN to the package version, and tests check every rendered SDK URL. The tag `v0.6.0` exists only after the release workflow has run on `main`, so the snippets work from that moment on.
- The product kit availability statement is attributed to the previous site rather than asserted as current. No new customer names, prices or firmware claims were added.
- Home waveform/pressure/orientation drawings are labelled illustrations. The UDON picture is an existing example screenshot.
- All existing source details remain reachable in Home disclosures; Build contains the expanded development guide. The Home first view prioritizes the three doors, then examples and a concise data/rate/browser/license summary.
- `robots.txt` remains `Disallow: /`; every generated page retains `noindex`.
