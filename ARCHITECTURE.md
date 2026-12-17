# Architecture
One Node HTTP server serves a JSON API and a single-page editor. No framework or build step.

## Priorities
1. A reliable create, edit, save, reopen loop with autosave.
2. Access rules enforced on the server: owner shares and renames, shared users edit.
3. Safety: shared HTML passes an allowlist sanitiser that strips all attributes.
4. No silent overwrites: each save carries a version; stale saves get 409.

## Tradeoffs
- State is one JSON value (file or Postgres row). Fine for a demo with one server instance; a real product needs separate tables for users, documents and permissions.
- `contenteditable` with `execCommand` (deprecated) is small but limited; I would move to TipTap or ProseMirror.
- Auth is mocked, so the user header can be spoofed. Not for real data.

## Left out
Real-time editing, .docx import, real auth, revoking access, comments, version history.

## Next 2-4 hours
Real auth, revoke and view-only roles, TipTap, .docx import.
