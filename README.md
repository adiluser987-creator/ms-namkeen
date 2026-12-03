MS NAMKEEN V3 - CLOUD CONNECTED FRONTEND (FIRST WORKING MILESTONE)

Files in this package:
- index.html, style.css, app.js: cloud-connected mobile PWA frontend
- supabase-config.js: enter Project URL + publishable key
- supabase-schema.sql: schema used by this app (same schema already run in your project)
- manifest.webmanifest, sw.js: PWA files

BEFORE UPLOADING
1. Open supabase-config.js in a text editor.
2. Replace PASTE_PROJECT_URL_HERE with your Supabase Project URL.
3. Replace PASTE_PUBLISHABLE_KEY_HERE with your sb_publishable_... key (or legacy anon public key if that's what your project provides).
4. Do NOT use service_role, secret key, database password, or personal login password.

FEATURES IN THIS FIRST CLOUD MILESTONE
- Supabase email/password login and profile/role lookup
- Owner dashboard with live aggregate totals
- Cloud raw material transactions
- Cloud production batch submission
- Cloud packing batch submission with brand and 500g/1kg sizes
- Cloud direct sales and Feri sales entry
- Feri trip start
- Owner review/approval of production and packing submissions
- Preliminary estimated finished-stock screen
- Role-aware navigation; database RLS remains the real security boundary

IMPORTANT LIMITATIONS
- This is the first connected milestone, not a complete accounting/ERP system.
- Customer master/pricing screens, Feri load/return reconciliation, stock ledger/opening balances, expense/purchase invoices, detailed reports and edit/delete workflows are not implemented yet.
- The stock screen is a preliminary estimate, not authoritative inventory. It currently does not filter only approved batches and does not fully account for Feri loads/returns or stock adjustments.
- Owner dashboard queries can show — if RLS denies a table query or a table/policy is missing.
- Test with sample entries and separate worker accounts before relying on it for business.

WORKER ACCOUNT SETUP
1. Supabase Dashboard > Authentication > Users > Add user.
2. Create worker email/password.
3. Copy that Auth user's UUID.
4. In SQL Editor run (change values):
   insert into public.user_profiles(user_id,full_name,role,active)
   values ('AUTH-USER-UUID','Worker Name','production',true);
   Allowed roles: production, packing, feri.
5. The worker signs into the app with their own email/password.

DEPLOY ON ANDROID USING EXISTING GITHUB REPOSITORY
1. Extract this ZIP on your phone.
2. In your existing GitHub repo, replace index.html, style.css, app.js, manifest.webmanifest, sw.js and add supabase-config.js.
3. Keep the existing supabase-schema.sql in repo only if desired; do not run it again if already executed.
4. Commit changes and wait for GitHub Pages deployment.
5. Open the HTTPS site in Chrome. Refresh; if stale, close installed PWA, clear site cache, reopen.

Do not share your keys in screenshots or chat. The publishable key is designed for client use, but RLS must remain enabled and correctly configured.
