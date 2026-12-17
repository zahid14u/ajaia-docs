# Ajaia Docs
A lightweight collaborative document editor.

## Run locally (Node 20+)
    npm install
    npm start        # http://localhost:3000
    npm test

## Test accounts
Alice, Bob and Carol. Switch with "Signed in as". No passwords: auth is mocked.

## Try sharing
As Alice: New document, type, Share with Bob. Switch to Bob and open it under "Shared with me".

## Storage
Local: `data.json`. Deployed: set `DATABASE_URL` to a Postgres database.

## Deploy (Render)
Push to GitHub, create a Web Service, build `npm install`, start `npm start`, add `DATABASE_URL`.

## Limits
Import supports .txt and .md only (under 200 KB). Markdown support covers headings, lists, bold and italic.
