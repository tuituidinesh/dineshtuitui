---
name: profile-site-maintenance
description: Maintain, review, and validate this XML-driven personal profile site and its local CMS.
---

# Profile Site Maintenance

Use this guide when reviewing or changing the profile website, its content, or its local CMS.

## Codebase

- `index.html` defines the profile page structure, responsive layout, and visual theme.
- `profile.xml` is the source of truth for public profile content.
- `profile.js` fetches `profile.xml`, safely parses its content, and renders the page.
- `cms.html` is the unlinked editor. It reads profile data, supports adding and removing entries, and sends saved XML to the local server.
- `serve.ps1` serves the site and writes valid CMS updates to `profile.xml`. It listens on the local computer only.
- `start-site.cmd` launches the local server.
- `AGENTS.md` contains the project's general communication, design, and validation instructions.

## Review-Only Mode

When asked to review or check the page without making changes:

1. Inspect the actual project files and available guidance.
2. Check wording clarity, existing links, and small-screen layout.
3. Report each finding with its location and a suggested improvement.
4. Disclose checks you could not perform.
5. Do not fix findings unless the user asks for changes.

## Editing Workflow

1. Read the relevant code and `AGENTS.md` before changing the project.
2. Keep the XML structure, CMS fields, XML serializer, and page renderer consistent when changing profile data fields.
3. Escape profile content before rendering it as HTML. Include only information intended to be public.
4. Preserve the existing visual theme, color palette, responsiveness, and interaction patterns unless the user requests otherwise.
5. Make focused changes and avoid adding dependencies. Explain the need before installing any.

## Validation

- For site or CMS changes, run `start-site.cmd` and check `http://127.0.0.1:8080/` at desktop and mobile widths.
- For CMS changes, check `http://127.0.0.1:8080/cms`, verify that edits save to `profile.xml`, then reload the homepage and confirm the content updates.
- Revert temporary test content and stop any server started for validation.
- After making changes, summarize them and explain exactly how to view and test them.

## Local Server Safety

`serve.ps1` is intended for local use. Do not expose it publicly without adding authentication and appropriate security controls. The CMS page is unlinked from the profile navigation, but an unlinked page is not access-controlled.
