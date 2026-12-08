# BAYLUX — WATCHES

Luxury watch e-commerce website: storefront in **French (default), Arabic (RTL) and English**, cart, cash-on-delivery checkout, customer accounts, moderated reviews, floating WhatsApp button and a protected admin dashboard at **`/admin`**.

**Stack:** Next.js 15 (App Router, TypeScript) · Tailwind CSS · Supabase (Postgres, Auth, Storage, Row Level Security)

---

## 1. Create the Supabase project (≈ 5 min)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the whole content of `supabase/migrations/0001_baylux_schema.sql`, click **Run**.
3. New query again, paste `supabase/seed.sql`, click **Run** (adds the 10 categories and 12 starter watches — edit or delete them later from the admin).
4. **Authentication → Providers → Email**: keep Email enabled. For customer accounts, leave "Confirm email" ON (recommended) or OFF if you want instant sign-up.
5. **Authentication → URL Configuration**: set *Site URL* to your domain (e.g. `https://www.baylux.ma`).

## 2. Create your administrator account

There is deliberately **no public admin registration**.

1. **Authentication → Users → Add user → Create new user**: enter the admin email + a strong password, tick *Auto Confirm User*.
2. **SQL Editor**, run (with your email):

```sql
update public.profiles set role = 'admin' where email = 'admin@baylux.ma';
```

Repeat for each additional administrator. To remove access: `set role = 'customer'`.

## 3. Run locally

```bash
cp .env.example .env.local      # then paste your keys (Supabase → Settings → API)
npm install
npm run dev                      # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

Without keys the site runs in read-only **demo mode** on the starter catalogue (no orders, no admin).

## 4. Deploy (Vercel recommended)

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) → *Add New Project* → import the repo.
3. Add the 3 environment variables from `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`).
4. Deploy, then connect your domain.

## 5. First things to do in `/admin`

- **Settings** → set your real **WhatsApp number** (digits only, e.g. `212612345678`), phone, email, address and social links; optionally upload a logo, set the delivery fee and choose enabled languages.
- **Settings → Homepage banners** → upload your hero photography (landscape, ≥ 2000 px wide).
- **Products** → replace the starter artwork with real product photography (4:5 portrait works best; photos are optimised automatically on upload), adjust prices, stock and texts in FR / AR / EN.

---

## What's where

| Area | Path |
|---|---|
| Homepage (hero, featured, men/women collections, new arrivals, best sellers, reviews) | `src/app/(store)/page.tsx` |
| Collections with category filters + sorting | `/collections/men`, `/collections/women`, `/collections/all` |
| Product page (gallery, colours, variations, stock, Add to cart, Buy now, details, reviews, JSON-LD) | `/product/[slug]` |
| Cart, checkout, order confirmation | `/cart`, `/checkout`, `/order/[ref]` |
| Reviews page + form | `/reviews` |
| Customer account (orders, status, history, profile, WhatsApp support) | `/account`, `/account/login`, `/account/register` |
| Admin: dashboard, orders, products, categories, reviews, settings | `/admin/*` |
| Translations (all storefront text) | `src/lib/i18n/dictionaries.ts` |
| Database schema, security rules, business logic | `supabase/migrations/0001_baylux_schema.sql` |

## Security model

- **Row Level Security** on every table. Visitors can only read active products, approved reviews, settings and banners.
- Orders are created **only** through the `place_order` database function: prices, stock and totals are recalculated in the database (never trusted from the browser), stock is reserved atomically, and order numbers are generated server-side (`BLX-1001`, …).
- Customers see only their own orders. Guests reach their confirmation page via an unguessable link.
- Admin access requires `profiles.role = 'admin'`, checked in middleware, in the admin layout, in every server action, and again by the database policies. Customers cannot change their own role (column-level privileges).
- New reviews are **forced to "pending"** by a database trigger, whatever the browser sends; they appear only after approval.
- Product images live in the public `media` storage bucket; only admins can upload, replace or delete.
- Passwords are handled by Supabase Auth (bcrypt); no password is ever stored by the app.

## Business rules built in

- Cash on delivery; currency MAD (shown as DH / د.م. / MAD).
- Cancelling an order **returns its items to stock**; re-opening a cancelled order takes them again.
- Every status change is recorded in the order history (visible to the admin and the customer).
- Language choice is saved in a cookie and on the customer's profile.

## Regenerating assets

- `node scripts/generate-watch-images.mjs` — regenerates the monochrome placeholder watch artwork.
- `npm run seed:sql` — rebuilds `supabase/seed.sql` from `src/lib/catalog-seed.ts`.
