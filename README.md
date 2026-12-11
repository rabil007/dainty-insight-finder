# DaintyHand

Marketing and catalog website for **DaintyHand** — a Kerala-based handcrafted gifting and celebration studio. Built with TanStack Start, React 19, and Tailwind CSS.

The public site reads catalog data from **MySQL/MariaDB** (with a static fallback when `DATABASE_URL` is not set). Leads can be saved as enquiries; customers may continue on WhatsApp. There is no checkout.

**Canonical current-state reference:** [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) (architecture, Admin features, safety rules). This README is the developer/ops entrypoint only.

## Prerequisites

- Node.js 22+
- npm
- MySQL 8+ / MariaDB (Hostinger database in production)

## Install

```bash
npm install
```

If `npm install` fails with a `nitro` peer dependency conflict, use:

```bash
npm install --legacy-peer-deps
```

## Environment variables

```env
# Public site URL (canonical, OG, sitemap)
VITE_SITE_URL=https://your-domain.com

# MySQL (required for admin + live catalog)
DATABASE_URL=mysql://user:password@localhost:3306/daintyhand

# Admin session signing (long random string, ≥32 chars)
ADMIN_SESSION_SECRET=your-long-random-secret

# Used by db:seed to create the admin user
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-strong-password

# Optional: persistent upload directory (recommended on Hostinger)
# Default on Hostinger: ../uploads next to the nodejs app folder
# UPLOADS_DIR=/absolute/path/to/uploads

# Optional: reverse proxies in front of Node that append to X-Forwarded-For.
# Rate limits read the client IP from the right-most trusted hop. Default 1.
# TRUSTED_PROXY_HOPS=1

# Optional analytics
# VITE_GA_ID=G-XXXXXXXX

# Optional Admin Web Push (public key is derived from the private key at runtime)
# WEB_PUSH_VAPID_PRIVATE_KEY=...
# WEB_PUSH_VAPID_SUBJECT=mailto:admin@example.com
# WEB_PUSH_VAPID_PUBLIC_KEY is legacy/optional and is not the runtime source of truth
```

Without `DATABASE_URL`, the site falls back to static data in `src/data/products.ts` and admin login will not work.

**Local vs production:** Use a local MySQL database in `.env` for development. Set production `DATABASE_URL` only in Hostinger hPanel — never in your local `.env`.

## Database setup

```bash
# Safe additive reconciliation (creates only missing tables/columns/uniques)
npm run db:ensure

# Read-only check that the database matches the current app schema
npm run db:verify

# Explicit initial/sample data — never part of routine production deploy
npm run db:seed
```

`npm run db:migrate` is the Drizzle Kit migrator. **Do not run it on production** until migration history is reconciled. It (and `db:generate`) refuses to run unless `ALLOW_DRIZZLE_KIT=1` is set. See `docs/database.md`.

Optional: `npm run db:studio` opens Drizzle Studio.

## Development

```bash
npm run dev
```

Opens the Vite dev server (default port `8080`). Runs `db:ensure` first when configured.

## Build

```bash
npm run build        # ensure + verify + compile (Hostinger / production)
npm run build:app    # compile only (no database)
npm run start        # run production server (Nitro node-server)
npm run preview      # preview production build locally
```

`npm run build` stops if schema reconciliation or verification fails. Use `npm run build:app` when you only need to compile (GitHub CI does this).

## Deploy on Hostinger (Node.js)

The production build uses **Nitro `node-server`** and outputs to `dist/`.

| Hostinger setting | Value                             |
| ----------------- | --------------------------------- |
| Framework preset  | **React Router**                  |
| Build command     | `npm run build`                   |
| Output directory  | `dist`                            |
| Entry file        | `dist/server/hostinger-entry.mjs` |
| Node version      | 22.x                              |

**First-time deploy steps:**

1. Create a MySQL database and user in hPanel → **Databases**
2. Add environment variables: `DATABASE_URL`, `ADMIN_SESSION_SECRET`, `VITE_SITE_URL`, plus `ADMIN_EMAIL` / `ADMIN_PASSWORD` for seeding
3. Export/backup the MySQL database
4. Confirm `DATABASE_URL` is available to the Hostinger build
5. Deploy with Hostinger Build Command `npm run build` (`db:ensure` → `db:verify` → `build:app`)
6. Smoke test homepage, catalog, `/admin/login`, Admin → Blog / Enquiries

Do **not** run `npm run db:seed` during routine deploys. Seed only for a brand-new empty database, as an explicit admin step.

Full ops notes (push VAPID, Playwright, caching): `docs/PRODUCTION_OPERATIONS.md`.

### hPanel environment variables (production)

Set these in **Websites → your site → Environment variables**, then **Save and redeploy**:

```env
VITE_SITE_URL=https://your-production-origin.example
HOST=0.0.0.0
NITRO_HOST=0.0.0.0
DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE
ADMIN_SESSION_SECRET=<long random string>
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<strong password>
UPLOADS_DIR=/absolute/path/to/persistent/uploads
```

Optional push vars: see `docs/PRODUCTION_OPERATIONS.md`. Generate keys with `npm run generate:vapid-keys` (never commit private keys).

Set WhatsApp and other contact details in **Admin → Settings** (`/admin/settings`). The public site reads them from MySQL.

`UPLOADS_DIR` is optional — the app defaults to `../uploads` beside the `nodejs` folder on Hostinger. Setting it explicitly is recommended.

### Persistent uploads

Admin uploads are saved **outside** `dist/` so redeploys do not wipe them:

| Location                       | Purpose                                        |
| ------------------------------ | ---------------------------------------------- |
| `public/uploads/`              | Bundled seed images at build time              |
| `../uploads/` or `UPLOADS_DIR` | Persistent runtime uploads (survives redeploy) |

`npm run build` copies seed images to both locations. New admin uploads always go to the persistent folder.

### Redeploy checklist

1. Export/backup the production database
2. Push latest code
3. Confirm env vars in hPanel, including `DATABASE_URL` at build time
4. Build with Hostinger command `npm run build` and wait for `Database schema verified.`
5. Smoke test: homepage, `/catalog`, `/admin/login`, Admin → Blog, Enquiries
6. Confirm WhatsApp in **Admin → Settings**

If ensure/verify fail, the deploy stops. Fix schema first. Do not replace `npm run build` with `build:app` on Hostinger — that would skip schema checks.

One-time production checks and commented additive SQL: `docs/production-schema-checks.sql` and `docs/production-schema-reconcile.sql` (if present). Full strategy: `docs/database.md`.

## Admin portal

| Path                      | Purpose                                              |
| ------------------------- | ---------------------------------------------------- |
| `/admin/login`            | Admin sign-in                                        |
| `/admin`                  | Dashboard (enquiry summary)                          |
| `/admin/enquiries`        | Lead list + status filters                           |
| `/admin/products`         | Product list, visibility, featured, duplicate        |
| `/admin/products/bulk`    | Bulk Quick Add (hidden drafts, multi-image)          |
| `/admin/products/$id`     | Create/edit product                                  |
| `/admin/categories`       | Category labels, blurbs, images                      |
| `/admin/services`         | Celebration services + page copy                     |
| `/admin/blog`             | Journal posts                                        |
| `/admin/testimonials`     | Homepage testimonials                                |
| `/admin/settings`         | Contact settings, password, push notifications       |

### Enquiries (leads)

Visitors can send an enquiry from **Contact**, product pages (**Get a Quote**), and services. The enquiry is saved first; then they may continue on WhatsApp.

Statuses: `new` → `contacted` → `quoted` → `confirmed` (or `lost`).

Admin notes are internal only. See `docs/enquiries.md`.

Product and category images use **file upload only** (no URL paste). Images are saved to the persistent uploads folder and served at `/uploads/*`.

## Tests

```bash
npm run test                 # Vitest unit tests
npm run lint                 # ESLint
npx tsc --noEmit             # Typecheck
npm run test:e2e             # Playwright (Chromium + scoped WebKit)
npm run test:e2e:chromium    # Chromium only
npm run test:e2e:webkit      # WebKit matrix
npm run test:visual          # Opt-in visual regression
npm run smoke                # Deployed-origin smoke (set SITE_URL)
```

WebKit e2e does not replace real-device iOS Safari checks. See `docs/PRODUCTION_OPERATIONS.md`.

## Other commands

```bash
npm run format               # Prettier
npm run db:ensure            # additive schema reconciliation
npm run db:verify            # read-only schema check
npm run build                # Hostinger: ensure + verify + compile
npm run build:app            # compile only (no database)
npm run generate:vapid-keys  # create Web Push VAPID keypair (local)
npm run validate:vapid-keys  # validate push env without printing secrets
```

## Configuration

| What                              | Where                                       |
| --------------------------------- | ------------------------------------------- |
| WhatsApp & contact details        | MySQL `site_settings` via `/admin/settings` |
| Products & categories (fallback)  | `src/data/products.ts`                      |
| Live catalog                      | MySQL via `src/lib/data.server.ts`          |
| Site URL (canonical, OG, sitemap) | `VITE_SITE_URL` env var                     |
| Full architecture / current state | `PROJECT_CONTEXT.md`                        |

## Project structure

- `src/routes/` — file-based pages (TanStack Router)
- `src/routes/admin*.tsx` — protected admin portal
- `src/components/site/` — public layout (header, footer, shell)
- `src/components/admin/` — admin shell, settings helpers, push UI
- `src/db/` — Drizzle schema and MySQL connection
- `src/lib/api/` — public + admin server functions
- `src/data/` — static catalog/blog fallback
- `public/uploads/` — bundled seed images
- `drizzle/migrations/` — SQL migrations (history may lag production; prefer ensure/verify)
- `scripts/` — ensure/verify/seed/smoke/vapid/Hostinger entry

## Public routes

| Path             | Page                                                              |
| ---------------- | ----------------------------------------------------------------- |
| `/`              | Home                                                              |
| `/catalog`       | Product catalog (`?category=`, `?page=`)                          |
| `/catalog/:slug` | Product detail                                                    |
| `/services`      | Celebration services                                              |
| `/blog`          | Journal index                                                     |
| `/blog/:slug`    | Journal post                                                      |
| `/custom`        | Custom order form → WhatsApp (no enquiry DB row)                  |
| `/contact`       | Contact & enquiry form                                            |
| `/sitemap.xml`   | Dynamic sitemap                                                   |
| `/robots.txt`    | Dynamic robots.txt                                                |
| `/health`        | DB + uploads readiness                                            |
| `/uploads/*`     | Uploaded / seed images                                            |
