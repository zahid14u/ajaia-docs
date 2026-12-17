# Ajaia Docs
A lightweight collaborative document editor inspired by Google Docs.

**Live:** https://ajaia-docs-kappa-one.vercel.app/

## Run locally (Node 20+)
    npm install
    npm start        # http://localhost:3000
    npm test

Local data is stored in `data.json` (created automatically, git-ignored).

## Test accounts
Alice, Bob and Carol. Switch with "Signed in as". No passwords: auth is mocked.

## Try sharing (2 minutes)
1. As Alice: New document, rename it, type some text, pick Bob and click Share.
2. Switch to Bob: the document appears under "Shared with me". Bob can edit but cannot rename or share.
3. Switch to Carol: nothing is visible (the server returns 404).

## Features
- Create, rename, edit and autosave documents (also Save button and Ctrl/Cmd+S)
- Bold, italic, underline, Heading 1/2, bullets, numbered lists
- Import a `.txt` or `.md` file as a new document (under 200 KB)
- Owner-based sharing with separate "My documents" and "Shared with me" lists
- Versioned saves: a stale save gets a clear 409 conflict message instead of overwriting

## Storage
Local: `data.json`. Deployed: Postgres via the `DATABASE_URL` environment variable.

## Deploy (Vercel)
1. Push the repo to GitHub and import it in Vercel (no build command needed).
2. Add a free Postgres database (for example Neon or Supabase) and set `DATABASE_URL` in the project's Environment Variables.
3. Redeploy. `vercel.json` routes `/api/*` to `api/index.js`; `public/index.html` is served statically.

Without `DATABASE_URL` on Vercel, writes fail because the filesystem is read-only.

## Limits
Import supports .txt and .md only (under 200 KB). Markdown covers headings, lists, bold and italic. Auth is mocked and not suitable for real data.
