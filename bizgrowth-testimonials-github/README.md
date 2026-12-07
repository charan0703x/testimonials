# BizGrowth Labs – Reel Portfolio & Testimonials (GitHub + Vercel + Supabase)

## 3-Step Deploy (Reuse Your Existing Supabase!)
1. **Supabase:** Open your existing Supabase project → **SQL Editor** → **New query** → paste `supabase-showcase-schema.sql` → click **Run** (creates separate `showcase_reels`, `showcase_testimonials`, and `showcase_settings` tables).
2. **GitHub:** Create a new repo (e.g. `bizgrowth-work`) and upload `index.html`, `package.json`, `vercel.json`, and the **`api` folder** (`api/_supabase.js`, `api/public.js`, `api/admin.js`).
3. **Vercel:** Import the repo (**Framework Preset: Other**), add your same Environment Variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSCODE=07052006`, plus optional `APIFY_API_TOKEN` to auto-fetch Reel thumbnails & views!), and click **Deploy**.
4. **Access:**
   - **Lead Showcase Page:** `https://work.bizgrowthlabs.in`
   - **Admin Panel:** `https://work.bizgrowthlabs.in/admin` (Passcode: `07052006`)
