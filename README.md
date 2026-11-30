# Pinoy Jogger Alert — Pasig
Amihan Season 2026–2027 • Pasig City & Metro Manila. Works for any month: the Tracker opens on the current month and has Previous/Next Month buttons. Old November 2026 logs are migrated automatically to a date-keyed store.

## Deploy on GitHub Pages
1. Create the repo `2026pinoyjoggeralert` under githubbest729 (existing URL keeps working).
2. Upload the unzipped files (`index.html` at the repo root, plus `.nojekyll` and `.well-known/`).
3. Settings > Pages > Deploy from branch `main` / root.
4. Open https://githubbest729.github.io/2026pinoyjoggeralert/ and check DevTools > Application > Manifest.

## Deploy on Netlify
Drag the unzipped folder into Netlify. No build command; publish directory is the root. `_headers` sets no-cache on `sw.js` and the manifest, the manifest content type, and security headers.

## After moving to a new domain: update these tags in `index.html`
- `<link rel="canonical" href="...">`
- `og:url`, `og:image` and `twitter:image` (absolute URLs of your new host, for example `https://your-site.netlify.app/og-image.png`)
Everything else is relative and works on any host or subpath. The manifest `id` is `./`.

## Phone alarms
Use the `.ics` button (Alert tab or Settings). Pick Dec 2026 – Jan 2027, the current month, or the next 90 days.

## Optional native build
See `native-capacitor/NATIVE-BUILD-GUIDE.md`. It never affects the static site.
