# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The Cloud Native Denver site: plain HTML, CSS and JS hosted on Netlify. There is no framework, no bundler and no runtime dependency. The only build step is `scripts/build.mjs`, a zero-dependency Node script that copies files into `dist/`.

## Commands

```sh
SITE_MODE=full npm run build          # the whole site, placeholders included
SITE_MODE=coming-soon npm run build   # the under-construction page only (also the default)
python3 -m http.server --directory dist 8000   # look at a build

# Reproduce a staging or deploy-preview build, noindex header included
SITE_MODE=full npm run build && cat headers/noindex >> dist/_headers

# Formatting (no config file; Prettier defaults)
npx prettier --check README.md CLAUDE.md package.json scripts cloudnativedenver coming-soon
```

- Node 18 or later. Nothing to install, and no lockfile.
- There is no test suite. The build is the check: it prints the mode and every file it wrote, and it fails if a coming-soon build contains `data-slot` markup.
- View pages through a server, not from disk. Every page except `cloudnativedenver/index.html` uses root-absolute paths (`/styles.css`), which do not resolve on `file://`. `python3 -m http.server` does not apply `_headers` or pretty URLs (`/thanks`), so CSP and caching can only be checked on a Netlify deploy.

## Architecture

### One codebase, two sites

`SITE_MODE` picks what the build publishes. `README.md` has the full table of modes, deploy contexts and the launch steps; read it before changing any of this.

- `cloudnativedenver/` is the full site **and** the home of every shared asset (`styles.css`, `main.js`, fonts, `_headers`, `robots.txt`, `sitemap.xml`, favicon, OG image).
- `coming-soon/` holds only three pages (`index.html`, `thanks.html`, `404.html`). They load the shared stylesheet and script from the full-site folder.
- `scripts/build.mjs` copies all of `cloudnativedenver/` in `full` mode. In `coming-soon` mode it copies only the names in its `SHARED` allowlist, then the three pages on top.

Consequences that are easy to miss:

- **A new file in `cloudnativedenver/` does not reach a coming-soon build** unless it is added to `SHARED`. That is deliberate: the allowlist is what keeps unfinished pages out of production.
- **Anything other than an exact `full` builds `coming-soon`**, including unset, empty and `Full`. Keep that fail-closed behaviour.
- **`styles.css` and `main.js` serve both sites.** Coming-soon rules (`.soon`, `.soon-foot`) live in the shared stylesheet, and a change to a shared rule changes both sites.
- **`sitemap.xml` and `robots.txt` are shared**, so the sitemap may only list URLs that exist in both modes until launch.
- **Both `index.html` files define the same Netlify form** (`name="signup"`), so submissions from either site land in one form. `thanks.html` and `404.html` exist in both trees and differ on purpose: the coming-soon versions do not link into full-site sections.

### Netlify contexts

`netlify.toml` sets `SITE_MODE` per deploy context: `production` (`main`) builds `coming-soon`; `staging` and `deploy-preview` build `full`. Mode differences belong in that file only. `main` and `staging` must carry identical code; do not create a branch whose content differs.

Netlify cannot scope headers to a context, so the `staging` and `deploy-preview` build commands append `headers/noindex` to `dist/_headers`. Which branch is production, and which branches deploy, are set in the Netlify UI and cannot be set in `netlify.toml`.

Changes go from a `feature/<name>` branch into `staging` by pull request, then `staging` into `main`.

### Headers and the CSP

`cloudnativedenver/_headers` is the single source of headers for both modes.

- The CSP is `default-src 'none'` with `'self'` only for scripts, styles, fonts, images, connections and form posts. **No inline `<script>`, inline `style=""`, inline event handler or external origin will load.** Adding any third party (analytics, an embed, a remote font) means editing the CSP in the same change and saying which origin was allowed and why.
- `Cache-Control` is deliberately absent from the `/*` rule, because Netlify concatenates values when two rules match the same path.
- Only `/assets/*` is `immutable`, so every file under it must carry a content hash in its name. Replacing a font means a new hash, then updating the `@font-face` URL in `styles.css` and the `<link rel="preload">` in all six HTML pages.

### Forms

The signup form is a Netlify Form, detected from static HTML at deploy time: `data-netlify="true"`, `netlify-honeypot="bot-field"`, a hidden `form-name` input and `action="/thanks"`. Keep those in the markup; a form injected by script is not detected. `main.js` only validates the email address and then lets the native POST go through. If it is ever changed to submit with `fetch`, the body must be `application/x-www-form-urlencoded` and include `form-name`.

### Content and design rules

- **Never invent events, speakers, member counts, sponsor logos or testimonials.** Unknown facts are bracketed placeholders on elements marked `data-slot`, for example `[MEETUP DATE]`. Pages in `coming-soon/` must contain no `data-slot` at all.
- One filled button per screen; every other action is an outlined button or a text link.
- Every colour and font goes through a custom property in the single `:root` block of `styles.css` (dark by default, with a `prefers-color-scheme: light` override). No literal colours past that block, no gradients, no emoji, no uppercase tracked labels. The only motion is short transitions on links and buttons, and any motion added must be switched off under `prefers-reduced-motion`.
- Monospace (Overpass Mono) is for dates, times, coordinates and similar metadata only.
- Pages must hold at 320px wide with no horizontal scroll, and body text stays at 4.5:1 contrast or better in both colour modes.
- Canonical and Open Graph URLs are absolute `https://cloudnativedenver.com` URLs. No localhost or `netlify.app` URLs in markup.
- The comment lines that open `styles.css` are the Hallmark design stamp and its waivers, read by the Hallmark `sloplint` tool. Keep them as the first lines of the file. `.hallmark/log.json` is that tool's build log.
