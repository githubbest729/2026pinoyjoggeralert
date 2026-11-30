# November 2026 Pinoy Jogger Alert (PWA)

## Deploy on GitHub Pages
1. Create an empty repo named `2026pinoyjoggeralert` under githubbest729.
2. Upload the unzipped files (`index.html` at the repo root, plus `.nojekyll` and `.well-known/`).
3. Settings > Pages > Deploy from branch `main` / root.
4. Open https://githubbest729.github.io/2026pinoyjoggeralert/ and check DevTools > Application > Manifest.

## Deploy on Netlify
Drag the unzipped folder into Netlify (or connect the repo). No build command; publish directory is the root. The `_headers` file sets no-cache on `sw.js` and `manifest.webmanifest`, the manifest content type, and basic security headers.

## After moving to a new domain: update these tags in `index.html`
- `<link rel="canonical" href="...">`
- `og:url`, `og:image` and `twitter:image` (all must be absolute URLs of your new host, for example `https://your-site.netlify.app/og-image.png`)
Everything else uses relative paths and works on any host or subpath. The manifest `id` is `./`, so the app identity follows wherever it is hosted.

## Optional native build
See `native-capacitor/NATIVE-BUILD-GUIDE.md`. It never affects the static site.
