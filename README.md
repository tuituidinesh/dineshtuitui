# Dinesh Tuitui — Profile Website

A responsive personal profile website for presenting professional experience, skills, education, certifications, languages, and contact links. The page uses a forest-green, sage, and warm-amber visual theme and does not require a frontend framework or package installation.

## Project files

- `index.html` — Main profile page, layout, responsive styles, and visual theme.
- `profile.xml` — Source of truth for profile content. Anything here may be visible to visitors when the site is published.
- `profile.js` — Loads and validates `profile.xml`, then renders the profile content into the page.
- `cms.html` — Unlinked local editor for changing profile details and managing skills, experience, education, certifications, and languages.
- `serve.ps1` — Local web server for the profile and CMS. It also validates and saves CMS updates to `profile.xml`.
- `start-site.cmd` — Starts the local server and opens the profile page in a browser.
- `AGENTS.md` — Project-specific development and communication guidance.
- `SKILL.md` — Project maintenance workflow and review guidance.

## Run locally

On Windows:

1. Double-click `start-site.cmd`, or run it from PowerShell.
2. Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/).
3. To edit profile content, open [http://127.0.0.1:8080/cms](http://127.0.0.1:8080/cms).
4. Save changes in the CMS, then reload the profile page to see them.
5. Close the server window or press `Ctrl+C` in it when finished.

The server listens on the local computer only. Do not expose it publicly; it has no authentication and is intended for local editing and preview.

## How profile content works

The homepage requests `profile.xml`. `profile.js` parses its sections and renders them into the page, escaping profile text before inserting it into HTML. Edit the XML directly or use the CMS. The CMS sends updates to the local server, which validates the XML before saving it.

## Hosting

The homepage can be deployed as a static site on a service such as GitHub Pages or Cloudflare Pages. Include `index.html`, `profile.js`, and `profile.xml` in the published site.

The CMS save function depends on the local PowerShell server and will not save changes when the site is hosted as a static page. To update a hosted profile, edit `profile.xml` locally and commit/push the change, or set up a hosting-compatible CMS workflow.

Before making the repository or site public, review `profile.xml` and remove any information you do not want publicly visible. A public repository also makes its source files readable to visitors.
