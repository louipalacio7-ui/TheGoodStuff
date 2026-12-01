# The Good Stuff: shop site

Files: index.html (public shop), admin.html (owner page), config.js, supabase-setup.sql.

## 1. Supabase (free)
1. supabase.com > New project.
2. SQL Editor > New query > paste supabase-setup.sql > Run (once).
3. Authentication > Users > Add user: the owner's email + password (tick "Auto confirm").
4. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
5. Project Settings > API: copy the Project URL and the anon public key into config.js.

## 2. Render (free static site)
1. Put these files in a GitHub repository.
2. Render > New > Static Site > pick the repo. Build command: empty. Publish directory: .
3. Deploy. Shop = your-site.onrender.com, owner page = your-site.onrender.com/admin.html

The anon key is meant to be public. Row Level Security (from the SQL) means only the logged-in owner can change anything.
