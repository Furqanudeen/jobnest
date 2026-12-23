# JobNest — Production-Grade Job Board

Live Demo: https://jobnest-app-mini-project.netlify.app/

A modern, accessible, responsive job-board marketplace built with **React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, React Hook Form + Zod**, and optional **Supabase** (Auth, Postgres RLS, and private Resume Storage).

## Features

- **Job Seeker Flows**: URL-synced multi-filter search (keyword, category, normalized location aliases, remote/hybrid/onsite, salary range, job type, experience), working sort & pagination, persistent job bookmarks, PDF resume upload, and application status tracking.
- **Employer Flows**: Role-based `/post-job` editor (create/edit/close roles), company profile pages (`/companies/:slug`), and applicant management dashboard.
- **Accessibility & Performance**: WCAG 2.2 AA landmarks and form associations, native `<dialog>` modals, light/dark mode parity, route code splitting, `JobPosting` JSON-LD SEO, and Netlify SPA `_redirects`.

## Quick Start

```bash
npm install
npm run dev
```

To connect a live Supabase backend, copy `.env.example` to `.env`, run `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor, and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Without `.env`, JobNest runs seamlessly using the 20-job local dataset and `localStorage` persistence.

## Scripts

- `npm run dev` — start local dev server
- `npm run typecheck` — TypeScript strict typecheck
- `npm run lint` — ESLint + `jsx-a11y` checks
- `npm test` — Vitest + React Testing Library unit/component tests
- `npm run build` — production build (`dist/`)
