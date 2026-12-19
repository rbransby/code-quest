# Code Quest

Working title for a web game that helps kids about ages 8–10 learn coding. The robot collects a battery by running a sequence of commands. Levels get harder as they are completed.

## Play locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm test
npm run lint
npm run build
```

## Progress and hosting

- Without Supabase keys, progress stays in the browser.
- Copy `.env.example` when a Supabase project exists. Do not commit keys.
- Optional schema: `supabase/schema.sql`.
- The app is a Next.js project intended for Vercel.

Plans and decisions live in Brainsby, not in this repository.
