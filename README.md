# PrintStub

For local use, create .env next to package.json and set TMDB_API_KEY to your TMDB API key or read access token. Use Node.js 22.9 or newer and run npm run dev. Open http://localhost:5173. Restart after changes. No dependencies are required.

On Sites, set TMDB_API_KEY as a secret production environment variable and redeploy. Never put a key in public/ or commit .env. Manual entry and uploads work without it.

The collection lives in IndexedDB in the current browser on the current origin. Use Collection to export a JSON backup before clearing site data or moving devices. Import merges by ticket ID and preserves local copies.

Print the A4 PDF at actual size (100%). Turn off fit-to-page scaling.

## GitHub

Extract the ZIP and open a terminal in the folder containing package.json. Create an empty GitHub repository, replace YOUR-USERNAME and YOUR-REPO below, then run

```sh
git init -b main
git add .
git commit -m "Initial PrintStub import"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

Keep .env local. Only the blank .env.example belongs in Git. GitHub Pages alone cannot run the server-side TMDB route. For live search, use a server or worker host and configure the TMDB_API_KEY secret there. The build command is npm run build and the worker entry point is dist/server/index.js.

## Bundled assets

Google Fonts supplies Anton, Archivo Black, Noto Sans Devanagari and Space Grotesk. See licenses/ for the SIL Open Font License texts. The sample artwork was generated for PrintStub. The TMDB logo is included for attribution.
