# ⚡ Deploying Morse Code Hero to Cloudflare

This repository is pre-configured for seamless hosting on **Cloudflare Pages** and **Cloudflare Workers**.

---

## 🚀 Option 1: Cloudflare Pages (Recommended — Zero Maintenance & Instant Edge CDN)

### A. Via Cloudflare Dashboard (Automatic Git CI/CD)
1. Go to the [Cloudflare Dashboard](https://dash.cloudflare.com/) > **Compute (Workers & Pages)** > **Create application** > **Pages** > **Connect to Git**.
2. Select your `morse-code-hero` repository.
3. In the **Build settings** section, configure:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `bun run build` (or `npm run build`)
   - **Build output directory**: `dist`
4. Click **Save and Deploy**.
5. Your application will be live globally on your `*.pages.dev` subdomain with automatic previews on every pull request!

### B. Via Wrangler CLI (Direct Deploy)
Run the following command from the project root:
```bash
bun run build
bunx wrangler pages deploy dist
```
*(Or with npm/npx: `npm run build && npx wrangler pages deploy dist`)*

---

## 🌐 Option 2: Cloudflare Workers (Static Assets on Edge)

1. Log in to your Cloudflare account with Wrangler:
   ```bash
   bunx wrangler login
   ```
2. Deploy directly:
   ```bash
   bun run build
   bun run deploy
   ```
   *(This uses `wrangler.jsonc` with Cloudflare Workers Assets to serve the SPA globally with zero latency).*

---

## 📁 Included Cloudflare Optimizations

- **`public/_headers`**: Configures immutable cache headers for `/assets/*` and HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- **`public/_redirects`**: Configures SPA client-side fallback routing (`/* /index.html 200`) so that `/translator`, `/game`, and `/reference` work seamlessly on direct page loads and refreshes.
- **`public/_routes.json`**: Optimizes Cloudflare Pages routing rule exclusions.
- **`wrangler.jsonc`**: Pre-configured configuration file for Cloudflare Workers Static Assets and Pages.
