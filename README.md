# pwf

A product where a business signs up and builds its own website: pick a template, edit text and
images, apply its logo, colours and fonts, preview, publish, and collect enquiries.

Built on [Payload](https://github.com/payloadcms/payload) (MIT) and its multi-tenant plugin, with
Next.js and Postgres. Payload's website template and multi-tenant example were the references.

## Run it

Needs Node 22.23+ or 24.22+, pnpm and Postgres (`docker compose up -d` starts one).

```bash
pnpm install
cp .env.example .env      # set PAYLOAD_SECRET
pnpm migrate
pnpm dev                  # http://localhost:3000
```

A published site is at `http://<name>.localhost:3000` (or `/s/<name>`).

To manage every account from `/admin`:

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' pnpm create-admin
```

`pnpm test` runs the data isolation and publishing tests. They write test data, so point
`DATABASE_URL` at a disposable, migrated database.

## What is in it

| Need | Where |
| --- | --- |
| Pages: home, about, products or services, industries, certifications, contact | Created at sign-up, edited under Dashboard |
| Legal pages: privacy, terms, cookie notice, disclaimer | Starter drafts. Publishing is blocked until blanks are filled and the owner confirms a lawyer reviewed them |
| Templates | Industrial, Services, Minimal (`src/lib/templates.ts`) |
| Logo, colours, fonts | Dashboard, Look and brand (including your own `.woff2`) |
| Preview and publish | `/preview` shows drafts. Visitors only see the last published copy |
| Enquiries | Built-in leads list with status, notes and CSV export |
| Search basics | Page titles and descriptions, sitemap.xml and robots.txt per site |

## Deploy on Vercel

1. Import this repository at vercel.com/new and deploy. This first build fails because there is no
   database yet.
2. In the project's Storage tab, add a Neon Postgres database and connect it (it sets `DATABASE_URL`).
3. In the same tab, create a Blob store with **public** access, connect it, and tick
   **Add a read-write token env var to this connection** (it sets `BLOB_READ_WRITE_TOKEN`).
4. In Settings, Environment Variables, add `PAYLOAD_SECRET` (a long random string).
5. Redeploy. The build runs the database migrations.

Leave `ROOT_DOMAIN` unset: published sites are then at `https://<project>.vercel.app/s/<name>`.
`SERVER_URL` defaults to the project's production domain. Uploads are limited to 4 MB.
Preview deployments use whatever database they are given and also migrate it.

## Before going live

- Uploads go to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, otherwise to `UPLOAD_DIR`, which
  must be a persistent disk. Back up the uploads and the database.
- Point a domain and a wildcard record (`*.yourdomain`) at it, with a wildcard TLS certificate.
  Set `SERVER_URL` and `ROOT_DOMAIN`.
- Outside Vercel, put it behind a proxy that overwrites `X-Forwarded-For` and set
  `TRUST_PROXY=true`, or rate limits are shared by all visitors.
- Rate limits are held in memory, so each server instance counts separately.
- Have a lawyer check the starter legal text and write the terms for your own product.

## Not built yet

Customers' own domains, business email, links to an outside CRM, email alerts for new enquiries,
password reset and email verification (all need an email provider), and billing.
