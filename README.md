# yashmahajan.com — Agent Trace portfolio

Next.js 15 (App Router) portfolio, deployed on Vercel.

## Pages
- `/` — animated avatar hero + **Agent Trace**: ask a question and watch a small grounded agent route → retrieve → validate
- `/projects` — tool filter, category tabs, live mini architecture on each card
- `/projects/[slug]` — case study per project, with its own share image (`opengraph-image.tsx`)
- `/experience` — career as a trace waterfall with a span inspector
- `/about` — "Human in the loop": model card, training run, photo strip
- `/contact` — status board and `POST /yash/inbox` composer

## Editing content
Almost everything lives in **`data/site.ts`**: projects (`PROJECTS`), roles (`SPANS`), skills, and the life cards (`LIFE`).
- Add a project: add an object to `PROJECTS`. Its page, share image and agent knowledge update automatically.
- Add a photo to the About strip: put the image in `public/life/` and set `photo: "/life/football.jpg"` on that `LIFE` entry.
- The agent (`lib/agent.ts`) only answers from this data, so it can't make things up.

## Develop
```bash
npm install
npm run dev
```

Fonts are self-hosted in `app/fonts` (SIL Open Font License). Tool logos come from Simple Icons (CC0) in `lib/icons.json`.
