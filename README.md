# links.aibm.dev

Bilingual (ES/EN) link page with an admin panel at `/admin`.
Next.js on Vercel, links stored in Supabase, sign in with GitHub.

## Local

    npm install
    npm run dev     # without Supabase settings it shows lib/seed.json
    npm test        # checks the database permissions

## Setup

1. **Supabase**: create a project (Vercel Marketplace or supabase.com). In the SQL Editor run
   `supabase/migrations/0001_links.sql`, then `0002_seed.sql`.
2. **GitHub OAuth app** (github.com/settings/developers):
   - Homepage URL: `https://links.aibm.dev`
   - Authorization callback URL: `https://<project-ref>.supabase.co/auth/v1/callback`
3. **Supabase → Authentication → Sign In / Providers → GitHub**: paste the client ID and secret there.
4. **Supabase → Authentication → URL Configuration**:
   - Site URL: `https://links.aibm.dev`
   - Redirect URLs: `https://links.aibm.dev/auth/callback`, `http://localhost:3000/auth/callback`
5. **Vercel**: set the two variables from `.env.example` (the Marketplace integration sets them for you),
   deploy, and add the domain `links.aibm.dev` to the project.

Only the GitHub account with id `49099639` (Alan1108) can edit; change it in `0001_links.sql`.
Changes saved in `/admin` show on the public page right away.
