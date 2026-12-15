# Project Instructions

## Communication

- Communicate with the user in English.
- After making changes, summarize what changed and explain exactly how to view and test them.

## Design

- Preserve the existing visual theme and color palette unless the user explicitly asks for a change.
- Keep the responsive layout and existing interaction patterns consistent.

## Project Structure

- `index.html` contains the profile page structure and visual styles.
- `profile.xml` is the source of truth for profile content. Only include information intended to be public.
- `profile.js` reads `profile.xml` and renders the profile page. Escape user-provided content before inserting it into HTML.
- `cms.html` is the unlinked editor page. Keep its fields and XML serialization consistent with `profile.xml` and `profile.js`.
- `serve.ps1` serves the site and handles CMS saves. It is designed to listen on the local computer only; do not expose it publicly without adding appropriate authentication and security controls.
- `start-site.cmd` starts the local server.

## Changes and Validation

- Make focused changes and avoid adding dependencies unless needed. Explain why before installing anything.
- For page or CMS changes, run `start-site.cmd`, open `http://127.0.0.1:8080/`, and check the page at desktop and mobile widths.
- For CMS changes, open `http://127.0.0.1:8080/cms`, verify that edits save to `profile.xml`, then reload the homepage and confirm the content updates.
- Revert any temporary test content and stop any test server started during validation.
