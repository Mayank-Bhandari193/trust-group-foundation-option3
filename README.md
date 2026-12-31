# Trust Group Foundation — Dynamic CMS Website (Option 3 Architecture)

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Neon Postgres (Drizzle ORM)**, and **Vercel Blob**, implementing the complete **Option 3 Dynamic Website Package** while preserving the exact public website UI and 8-section navigation.

## Option 3 Features Implemented

- **Preserved Public Website:** All 8 primary navigation sections (`About Us`, `Our Initiatives`, `Events & Activities`, `Our Impact`, `Insight`, `Press / Media`, `Governance & Disclosures`, `Contact Us`) with an independent social-impact identity.
- **Database Integration (`Neon Postgres` + `Drizzle ORM`):** Dynamic storage for homepage slides, pages, initiatives, events, beneficiary stories, blogs/publications/newsletters, press/media, photo gallery, statutory disclosures, contact/career enquiries, role-based users, and audit logs. Auto-creates tables and seeds initial Foundation content on first connection.
- **Full Admin Dashboard (`/admin`):**
  - Secure admin login (`/admin/login`) with bcrypt password hashing & HMAC-SHA256 signed `HttpOnly` cookies
  - Role-based admin access (`super_admin` and `editor`)
  - Dashboard overview with counts, recent enquiries, and security/audit activity
  - Manage homepage hero slider, impact figures, site contact settings, website pages, and trustees
  - Add, edit, and delete initiatives, upcoming/past events, beneficiary stories, blogs, newsletters, publications, news, press releases, videos, podcasts, and gallery photos
  - Upload images and annual impact report / governance PDFs via **Vercel Blob** (`@vercel/blob`)
  - Manage contact & career enquiries with status tracking (`new`, `in_review`, `resolved`) and internal notes
  - Centralized SEO title and meta description management
  - One-click full JSON database backup download (`/api/admin/backup`) and security configuration checks

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `DATABASE_URL` — Neon Postgres connection string (provisioned via Vercel Marketplace → Storage → Neon)
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob token (provisioned via Vercel Storage → Blob)
- `AUTH_SECRET` — Strong random secret (minimum 32 characters) for signing session cookies
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — Initial Super Admin login seeded automatically on first database boot
- `NEXT_PUBLIC_SITE_URL` — Canonical deployment URL

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the Admin Dashboard.

## Production Verification

```bash
npm run lint
npm run build
npm run start
```
