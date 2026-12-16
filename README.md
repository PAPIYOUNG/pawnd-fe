# PAWND Web

**Live demo:** https://pawnd-delta.vercel.app (no sign-up)

Web app of PAWND, a lost & found platform for pets in Thailand. The API lives in the
`pawnd-be` repository.

**Stack:** Next.js 16 · React 19 · Tailwind CSS 4 · Auth.js · Leaflet · Socket.IO

## What you can do

Without signing in: browse and search lost and found posts, see them on a map, open a post
and its timeline, download a flyer PDF, and view a pet's public QR profile.

With the demo account: create posts and pet profiles, upload photos, review matches, generate
QR tags, and chat with post owners. Filling in details from a photo and searching by photo use
an AI provider and appear only when live AI is enabled.

Not available in the public demo: community posts and the AI match overview page (unfinished),
AI avatar generation (paid model, sample images are shown instead), the admin area,
registration, and password or account changes.

## Run locally

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev
```

| Variable                    | Purpose                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `API_URL`                   | API URL used by the server                                     |
| `NEXT_PUBLIC_PAWND_API_URL` | API URL used by the browser                                    |
| `AUTH_SECRET`               | Session encryption secret (`openssl rand -base64 32`)          |
| `NEXT_PUBLIC_DEMO_MODE`     | `true` for the public demo. Use together with the API's `DEMO_MODE` |
| `NEXT_PUBLIC_DEMO_AI_ENABLED` | `true` shows the AI photo tools in the demo. Use together with the API's `DEMO_AI_ENABLED` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_LINE_CHANNEL_ID` | Only needed outside demo mode |

## Public demo mode

`NEXT_PUBLIC_DEMO_MODE=true` replaces the sign-in form with a one-click demo account, hides
unfinished features, returns 404 for their URLs, and shows how much of the demo quota is used.
The list of hidden pages is in `src/lib/demo.ts`. These are interface changes only: the API
enforces the limits itself.

## Deploy to Vercel

Import the repository, set the variables above for Production, and deploy. Variables that
start with `NEXT_PUBLIC_` are read at build time, so redeploy after changing them.
