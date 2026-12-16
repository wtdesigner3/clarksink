# Clark Sinks / Empyrean Sinks — Next.js Migration Guide

## 1. Architecture Summary
- **Framework:** Next.js 16.5.1 (App Router) + React 19
- **Database:** MongoDB Atlas (`clarksink` database via Mongoose)
- **Media Storage:** Cloudinary (`USE_CLOUD_STORAGE=true`, folder `clarksink/`)
- **CMS Dashboard:** Ported from `ogheavyduty-next` into `/dashboard` (`ThemeProvider`, `Sidebar`, `Topbar`, `DataTable`, `MediaSelector`)
- **Authentication:** `HttpOnly` JWT cookies (`admin_token`), `bcryptjs` password hashing (with lazy `md5` upgrade support), Edge JWT verification in `src/proxy.js` (`jose`), and per-module RBAC in `src/app/lib/auth.js`.

## 2. Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` and configure **newly created** credentials:
- `NEXT_PUBLIC_SITE_URL` — Public site URL (`http://localhost:3000` locally, `https://bestkitchensinks.co.in` in production)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Random 32+ byte secret
- `USE_CLOUD_STORAGE` — `"true"`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_ROOT_FOLDER`
- Optional: `SMTP_*`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_ID`

## 3. Useful Scripts
- **Seed non-sensitive content from MySQL dump:**
  ```powershell
  node --env-file=.env.local scripts/seed-from-sql.mjs
  ```
- **Migrate local `public/uploads` images to Cloudinary:**
  ```powershell
  node --env-file=.env.local scripts/migrate-uploads-to-cloudinary.mjs
  ```
- **Create a Super Admin user:**
  ```powershell
  node --env-file=.env.local scripts/create-admin.mjs --email="admin@example.com" --password="YourStrongPassword" --name="Admin"
  ```

## 4. Key Routes
- **Public Storefront:** `/`, `/about`, `/contact`, `/blogs`, `/blog-details/[url]`, `/faq`, `/features`, `/gallery`, `/support-center`, `/career`, `/research`, `/complaint`, `/visualize`, `/page/[url]`
- **Catalog & E-commerce:** `/category/[url]`, `/product-category/[curl]`, `/product/[url]`, `/products/[url2]`, `/product-detail/[url]`, `/search`, `/cart`, `/checkout`, `/thank-you`
- **Auth & B2B Portals:** `/login`, `/register`, `/distributor`, `/retailer`, `/plumber`, `/clients`, `/redeem-products`
- **CMS Dashboard:** `/admin/login`, `/dashboard`, `/dashboard/catalog/categories`, `/dashboard/catalog/products`, `/dashboard/orders`, `/dashboard/complaints`, `/dashboard/users`, `/dashboard/enquiries`, `/dashboard/blogs`, `/dashboard/media`, `/dashboard/settings`
- **SEO:** `/sitemap.xml`, `/robots.txt`, plus 301 redirects for legacy `.php` URLs in `next.config.mjs`.

## 5. Production Deployment (Vercel / Node)
1. Set all `.env.example` variables in your hosting provider's environment settings.
2. Build command: `npm run build`
3. Start command: `npm run start`
4. Verify `/api/health` returns `{"ok":true,"dbConnected":true}`.
