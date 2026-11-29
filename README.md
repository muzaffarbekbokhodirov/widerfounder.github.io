# WIDER — Learn more. Think better. Go further.

WIDER is a multilingual learning platform for language learning, AI and no-code, sales, first-principles thinking, leadership, and entrepreneurship.

## Technology

- React 19, TypeScript, Vite, React Router
- Supabase Auth, PostgreSQL, Row Level Security, and Edge Functions
- Server-side OpenAI integration for the AI learning assistant
- Responsive custom CSS
- Vercel / Netlify deployment configuration

## Included features

- Responsive WIDER-branded website and six educational departments
- Seven language pathways: English, French, Spanish, Mandarin Chinese, Russian, Korean, and German
- Six proficiency stages per language and appropriate CEFR / HSK / TOPIK framework labels
- **1,368 published curriculum lessons across 72 courses**
  - 1,008 lessons across the seven language programs
  - 360 lessons across AI & No-Code, Sales, First Principles Thinking, Leadership, and Entrepreneurship
  - Every lesson has English, Uzbek, and Russian titles, summaries, and full lesson text
  - Every lesson includes an objective, core explanation, worked example, guided practice, understanding check, and reflection
- Independent interface-language and lesson-explanation-language preferences
- Lesson browsing, progress tracking, and dashboard
- Server-scored 40-question Sales exam; 30/40 (75%) is the pass mark
- Automatic WIDER Sales program certificate after a passing score
- Public certificate verification and PDF printing
- Free / Premium plans, premium requests, manual activation, expiry management
- Feedback submission and administration
- Founder administration for learners, plans, feedback, content, and editorial review
- Secure Supabase Row Level Security and admin RPC functions
- AI tutor Edge Function with server-side key handling and daily Free usage limit
- GitHub Actions build workflow and Vercel / Netlify SPA routing

## Curriculum publication and editorial status

The 1,368 lessons are published and learner-accessible after all Supabase migrations have been applied. Their explanations are original WIDER teaching material generated around the curriculum topics; they are not copied from the linked organizations.

Every lesson includes a suggested external learning reference. To avoid falsely claiming institutional endorsement or source verification, the seed migration sets `source_status = 'needs_review'` and `content_status = 'published_review_needed'`. The lesson stays published and clearly displays that the reference still needs editorial verification. The founder Admin → Content Review area can confirm source alignment and usage terms. Only mark a source verified after actually checking the reference and relevant rights.

Run `python scripts/verify-published-curriculum.py` to check the migration locally before applying it. The content is structured and usable for learning, but a generated curriculum is not a substitute for specialist review. In particular, have qualified language teachers review level accuracy, natural usage, target-language examples, and all Uzbek/Russian translations before treating the library as fully quality-assured. Some external providers may offer different levels of content, account requirements, or access conditions.

## 1. Run locally

Install Node.js 20 or newer. From the project folder:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase environment variables, the website runs in demo mode with a small set of local preview data. The complete 1,368-lesson library, secure accounts, synchronized progress, AI, exam scoring, certificates, and admin workflows require the Supabase backend.

## 2. Configure Supabase

1. Create a Supabase project at <https://supabase.com>.
2. Install the Supabase CLI and sign in (`supabase login`).
3. Link this folder to the project (`supabase link --project-ref YOUR_PROJECT_REF`).
4. Push all database migrations in order:

```bash
supabase db push
```

The migrations are in `supabase/migrations/` and must be applied in numeric/date order, from `202611290001_initial_schema.sql` through `202611290007_publish_complete_curriculum.sql`. Migration 007 upserts the full three-language lesson content and marks all 1,368 records as published while retaining the honest pending-reference-review state.

If you use the Supabase SQL Editor instead of the CLI, run the complete contents of each migration in order. Do not skip migration 007; it is the step that publishes the full curriculum.

Copy your Supabase Project URL and anon / publishable key into `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Set the local and production site URLs in Supabase **Authentication → URL Configuration**. To enable Google sign-in, configure the Google provider with credentials from Google Cloud and add the Supabase callback URL to the OAuth client.

### Give the founder account admin access

Register your founder account through WIDER first. Then run this in the Supabase SQL Editor, replacing the value with the exact account email:

```sql
update public.profiles
set role = 'admin'
where email = 'YOUR_FOUNDER_EMAIL';
```

Never place an administrator password or the Supabase service-role key in frontend code. The database restricts user-editable profile fields and uses server-checked admin functions for privileged actions.

## 3. Configure the AI tutor

The AI provider key must stay server-side. Do not place it in a `VITE_` variable or commit it to GitHub.

```bash
supabase secrets set OPENAI_API_KEY=YOUR_PRIVATE_API_KEY
supabase secrets set OPENAI_MODEL=gpt-4o-mini
supabase secrets set APP_ALLOWED_ORIGINS=https://YOUR_LIVE_DOMAIN,http://localhost:5173
supabase functions deploy ai-tutor
supabase functions deploy admin-user-action
```

Replace the example origins with the exact allowed website origins (do not include spaces between comma-separated values). The AI Edge Function validates the signed-in user, checks the daily Free quota, and calls the configured model. AI usage may incur provider charges; it is not an unlimited free service. Supabase provides the Edge Function service-role secret at runtime; never expose it to the browser.

## 4. Publish to GitHub

1. Extract the ZIP file.
2. Create a new empty repository at <https://github.com/new>.
3. Upload the contents of the extracted `wider-github-project` folder, including `src`, `public`, `scripts`, `supabase`, `package.json`, and configuration files.
4. Commit the files to the `main` branch.

Or use Git from a terminal:

```bash
git init
git add .
git commit -m "Build WIDER learning platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Keep `.env.local` out of Git. The `.gitignore` excludes local environment files and build output.

## 5. Deploy with Vercel

1. Sign in to <https://vercel.com> using GitHub.
2. Import the WIDER repository.
3. Select **Vite** as the framework preset.
4. Use `npm run build` as the build command and `dist` as the output directory.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project environment variables.
6. Deploy and add the resulting production URL to Supabase Authentication's allowed redirect URLs.

The included `vercel.json` and `netlify.toml` support client-side application routes.

## 6. Before a public launch

- Replace `public/wider-logo.svg` with the exact founder-supplied WIDER logo. The included SVG is a temporary recreation of the written logo description.
- Review all lesson references, usage terms, target-language examples, and translations. Lessons are published but their external references are not marked verified by the seed migration.
- Test sign-up, email confirmation, password recovery, Google OAuth, RLS, account suspension, Premium expiry, exam attempts, certificate verification, and admin access with separate learner and admin accounts.
- Confirm the Premium payment process. The current workflow records requests and lets an administrator activate access manually; it does not collect card details or automatically charge users.
- Configure domain-specific Edge Function origins and test the AI tutor with an API key that you control.
- Add a privacy policy and terms that match the actual service and applicable law.
- Review all responsive layouts and accessibility in English, Uzbek, and Russian.

WIDER certificates confirm completion of WIDER learning programs. They are not external accreditation, university degrees, or government-issued qualifications.

## Useful commands

```bash
python scripts/verify-published-curriculum.py  # validate all 1,368 lesson records and translations
npm run dev       # local development server
npm run typecheck # TypeScript checks
npm run build     # production build
npm run preview   # preview the production build
```

## Security rules

- The Supabase anon / publishable key is expected in the browser and must be protected by RLS.
- Store `OPENAI_API_KEY` and other private secrets only in Supabase Edge Function secrets.
- Never expose the Supabase service-role key.
- Admin routes are protected by database checks, not merely hidden in the interface.
- Do not rely on demo mode for real user data. Demo progress is local to the current browser.
