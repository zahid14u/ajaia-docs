# AI workflow note

## Tools used
Claude (chat) for scaffolding, code review and documentation drafts. Vercel and Postgres for deployment; no other AI tools. <!-- CONFIRM: edit if you used Copilot, Cursor, etc. -->

## Where AI materially sped things up
- First version of the Node server, the single-page editor and the API test.
- Drafting the README, architecture note and this submission.
- Final code review and a checklist of edge cases to test.

## What I changed or rejected
<!-- EDIT: replace with your real changes. True examples found in the repo: -->
- Changed the deployment path from the documented Render setup to Vercel plus Postgres, and updated the README to match.
- Kept the stack deliberately small (no framework, no build step) instead of adding a heavier editor library; noted TipTap/ProseMirror as the next step.
- Chose a strict sanitiser that removes all attributes rather than trusting editor output.
- <!-- add 1-2 more things you personally changed or rejected -->

## How I verified correctness and quality
- Automated test (`npm test`): access control (404 for non-shared users, 403 for non-owner sharing), HTML sanitising, version conflicts (409), persistence call, Markdown import.
- Manual browser checks: create, rename, each formatting button, refresh persistence, .txt and .md import, sharing from Alice to Bob, Carol seeing nothing, Bob unable to rename or share, saving in two tabs to trigger the conflict message.
- Reviewed the sanitiser against inputs such as `<script>`, inline event handlers and unclosed tags.
- Checked the deployed URL as well as localhost, since serverless storage behaves differently.
