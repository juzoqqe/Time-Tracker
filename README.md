# Time Tracker (AI Developer Test Task)

Production-ready starter implementation of a time tracking app built with clean layer separation:

- Presentation/UI (App Router pages + React components)
- State/logic (client handlers + server repository logic)
- API layer (Next.js Route Handlers)
- Data layer (Prisma ORM + SQLite)

## Tech Stack

- `Next.js` (App Router, TypeScript)
- `React`
- `Tailwind CSS`
- `Prisma ORM`
- `SQLite`

## Implemented Features

- Tracker page:
  - `Start / Stop` active timer
  - Task input with autocomplete from previous task names
  - Project/client selector
  - Always-visible active timer block
  - Today's entries list
  - Grouping by project with total duration
  - Entry edit (task/project/duration in `HH:MM`)
  - Entry delete
- Projects page:
  - List projects
  - Add project
  - Edit project (name/client/color)
- Reports page:
  - Period filter (`day`, `week`, `month`)
  - Aggregation by project
  - CSV export

## Project Structure

```text
src/
  app/
    api/                      # route handlers (API layer)
    page.tsx                  # tracker page
    projects/page.tsx         # projects page
    reports/page.tsx          # reports page
  components/                 # presentation layer
  lib/                        # client API helpers
  server/
    db/prisma.ts              # prisma singleton
    repositories/             # domain/data logic
prisma/
  schema.prisma               # DB schema
  migrations/                 # migration history
```

## Local Run

1) Install dependencies:

```bash
npm install
```

2) Create DB and generate Prisma client:

```bash
npx prisma migrate dev
```

3) Start dev server:

```bash
npm run dev
```

4) Open:

- [http://localhost:3000](http://localhost:3000)

## Useful Commands

```bash
npm run lint
npm run build
npx prisma studio
```

## API Overview

- `GET /api/bootstrap` - tracker initial payload
- `GET /api/projects` - list projects
- `POST /api/projects` - create project
- `PATCH /api/projects` - update project
- `POST /api/time-entries/start` - start active entry
- `POST /api/time-entries/stop` - stop active entry
- `PATCH /api/time-entries/:id` - edit finished entry
- `DELETE /api/time-entries/:id` - delete finished entry
- `GET /api/reports?period=day|week|month` - report data
- `GET /api/reports/csv?period=day|week|month` - CSV export

## Vercel Deploy Checklist

1) Push repository to GitHub/GitLab.
2) Import project in Vercel.
3) Set `DATABASE_URL` in Vercel env vars.
   - For SQLite preview/demo, you can keep local usage only.
   - For stable cloud deploy, switch to Postgres/Supabase and update `DATABASE_URL`.
4) Build command: `npm run build`.
5) After first deploy, run migrations on target DB.
6) Verify:
   - timer start/stop,
   - CRUD entries,
   - project add/edit,
   - reports + CSV export.

## Submission Artifacts

For final task submission prepare:

- Public deployed URL
- Repository URL
- This README
- Prompt log file (template provided in `PROMPT_LOG.md`)
