TinyToys V3.4 — Secure Admin

Replace public/products.csv and public/images with your real products. Edit public/config.js for WhatsApp and brand. Never put secrets in these files.
Set two server-side environment secrets: ADMIN_PASSWORD (at least 12 characters, use a random strong password), ADMIN_SESSION_SECRET (at least 32 characters, independent random value). Generate a secret with: python -c "import secrets; print(secrets.token_hex(32))"
Vercel: import project root containing vercel.json, api and public; framework Other. Set both environment variables for Production, then deploy/redeploy. Commercial usage requires an eligible paid plan.
Visit /admin over HTTPS. Login, export products.csv or config.js, replace in public folder and redeploy. No database or direct server writes. The shop is public and prices/images are public by design. Login fails closed if secrets are missing. Session expires after 24h; password or secret rotation invalidates existing sessions. Logout clears current browser cookie; no centralized revocation or distributed login rate limiting; configure host-side rate limits or Cloudflare Access if needed. Test unauthorized access, login, logout and CSV export on deployed site before sharing QR. Demo products/images included.

V3.4: merged admin routing and responsive dashboard patch. Login/logout forms submit to /api/admin?action=login or logout; redirect to /admin. Keep existing environment variables. Preserve your existing public/products.csv, public/config.js and real images when upgrading.

V3.5 Auto Publish (Vercel)
Keep ADMIN_PASSWORD and ADMIN_SESSION_SECRET. Add GITHUB_TOKEN (fine-grained PAT, selected repository, Contents read/write), GITHUB_OWNER, GITHUB_REPO, optionally GITHUB_BRANCH (defaults to repository default branch; must be Vercel production branch). Redeploy after setting variables. GitHub token is server-only. Admin loads current GitHub data and Save & Publish commits CSV, config and pending images together. Vercel must have Git auto-deploy enabled. A commit is not confirmation of deployment. If a conflict occurs export backups and reload. Max 3.8 MB JSON per save; split images into batches. Keep real public/products.csv, config.js and images when upgrading. Never commit tokens. Test on live deployment before use. 


V3.7 SEO: npm run build creates dist, with metadata, sitemap, product share pages and robots.txt. Set SITE_URL to the production origin if it changes. Keep Output Directory dist, Build Command npm run build. Do not overwrite real public/products.csv, public/config.js or product images during updates. Submit sitemap.xml in Google Search Console. Google indexing is not guaranteed.

V3.8: Compact admin with tabs, product search, edit dialog and persistent publish bar. Keep your live public/products.csv, public/config.js and public/images when updating.
