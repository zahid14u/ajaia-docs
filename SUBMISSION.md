# Submission: Muhammad Zahid Ghaffar (zahid.14u@gmail.com)

Full Stack Product Engineer assignment, Ajaia LLC

## Links

- **Live product:** https://ajaia-docs-kappa-one.vercel.app/
- **Walkthrough video:** https://youtu.be/fe86_418NOE.
  Narration is text-to-speech because I have no microphone.
  **GitHub:** https://github.com/zahid14u/ajaia-docs
- **Drive folder:** https://drive.google.com/drive/folders/1XO6zfqIhbQvsKEd6_P96KIjnU5kfxvEe?usp=drive_link

## Test accounts (no passwords, mocked auth)

Use the "Signed in as" dropdown: **Alice**, **Bob**, **Carol**.
Quick sharing check: as Alice create a document and share it with Bob, then switch to Bob (sees it under "Shared with me") and Carol (sees nothing).

## What is included

| Path                                | Purpose                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| `server.js`                         | HTTP server, API, access rules, sanitiser, Markdown import, storage adapters |
| `api/index.js`, `vercel.json`       | Vercel serverless entry and routing                                          |
| `public/index.html`                 | Single-page editor UI                                                        |
| `test/app.test.js`                  | Automated API test                                                           |
| `package.json`, `package-lock.json` | Dependencies and scripts                                                     |
| `README.md`                         | Local setup, run, test and deploy instructions                               |
| `ARCHITECTURE.md`                   | Architecture note: priorities and tradeoffs                                  |
| `AI_WORKFLOW.md`                    | AI tools, speed-ups, changes and verification                                |
| `VIDEO_URL.txt`                     | Walkthrough video link                                                       |
| `SUBMISSION.md`                     | This file                                                                    |

## What works end to end

- Create, rename, edit, autosave, save and reopen documents
- Bold, italic, underline, Heading 1/2, bulleted and numbered lists
- Import `.txt` / `.md` into a new editable document (under 200 KB; stated in the UI and README)
- Sharing: owner grants access to another user; "My documents" vs "Shared with me" lists; only the owner can rename or share; non-shared users get 404
- Persistence in Postgres (deployed) or a JSON file (local); formatting kept as sanitised HTML
- Validation and errors: title length, file type and size, invalid JSON, unknown users, version conflicts (409)
- Automated test: `npm test`

## Intentionally deprioritised

Real authentication, real-time collaboration, `.docx` import, revoking access, view-only roles, comments, version history, export.

## Incomplete or known limitations

- Auth is mocked; the user header can be spoofed, so this is not for real data.
- All state is one JSON value; simultaneous saves from separate serverless instances could overwrite each other. Acceptable for a demo, not for production.
- The editor uses `contenteditable` with `execCommand` (deprecated), which can produce slightly odd HTML in edge cases.

## Next with another 2-4 hours

1. Real auth and a normalized schema (users, documents, permissions tables)
2. Revoke access and view-only / editor roles
3. Move the editor to TipTap/ProseMirror
4. `.docx` import and Markdown/PDF export
