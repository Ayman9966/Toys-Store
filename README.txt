TinyToys V3.4 — Secure Admin

Replace public/products.csv and public/images with your real products. Edit public/config.js for WhatsApp and brand. Never put secrets in these files.
Set two server-side environment secrets: ADMIN_PASSWORD (at least 12 characters, use a random strong password), ADMIN_SESSION_SECRET (at least 32 characters, independent random value). Generate a secret with: python -c "import secrets; print(secrets.token_hex(32))"
Vercel: import project root containing vercel.json, api and public; framework Other. Set both environment variables for Production, then deploy/redeploy. Commercial usage requires an eligible paid plan.
Visit /admin over HTTPS. Login, export products.csv or config.js, replace in public folder and redeploy. No database or direct server writes. The shop is public and prices/images are public by design. Login fails closed if secrets are missing. Session expires after 24h; password or secret rotation invalidates existing sessions. Logout clears current browser cookie; no centralized revocation or distributed login rate limiting; configure host-side rate limits or Cloudflare Access if needed. Test unauthorized access, login, logout and CSV export on deployed site before sharing QR. Demo products/images included.

V3.4: merged admin routing and responsive dashboard patch. Login/logout forms submit to /api/admin?action=login or logout; redirect to /admin. Keep existing environment variables. Preserve your existing public/products.csv, public/config.js and real images when upgrading.
